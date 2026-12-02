<?php

namespace App\Tests\Api;

use App\Entity\User;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Serializer\SerializerInterface;

final class UserSerializationTest extends KernelTestCase
{
    public function testSerializedUserDoesNotExposePasswordHash(): void
    {
        self::bootKernel();
        $user = (new User())->setEmail('a@example.com')->setPassword('$2y$sekretny-hash')->setFirstName('Ala');

        $json = self::getContainer()->get(SerializerInterface::class)->serialize($user, 'json');
        $data = json_decode($json, true, flags: JSON_THROW_ON_ERROR);

        self::assertStringNotContainsString('sekretny-hash', $json);
        self::assertArrayNotHasKey('password', $data);
        self::assertSame('a@example.com', $data['email'] ?? null);
    }

    public function testReadGroupHidesPasswordAndAccountStatus(): void
    {
        self::bootKernel();
        $user = (new User())->setEmail('a@example.com')->setPassword('$2y$sekretny-hash');

        $data = self::getContainer()->get(SerializerInterface::class)
            ->normalize($user, 'json', ['groups' => ['user:read']]);

        self::assertArrayNotHasKey('password', $data);
        self::assertArrayNotHasKey('accountStatus', $data);
        self::assertArrayNotHasKey('roles', $data);
        self::assertSame('a@example.com', $data['email']);
    }
}
