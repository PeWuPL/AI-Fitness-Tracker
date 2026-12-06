<?php

namespace App\Tests\Security;

use App\Entity\Activity;
use App\Entity\User;
use App\Security\Voter\OwnerVoter;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Security\Core\Authentication\Token\NullToken;
use Symfony\Component\Security\Core\Authentication\Token\UsernamePasswordToken;
use Symfony\Component\Security\Core\Authorization\Voter\VoterInterface;

final class OwnerVoterTest extends TestCase
{
    private function user(int $id): User
    {
        $user = (new User())->setEmail("u$id@example.com");
        (new \ReflectionProperty(User::class, 'id'))->setValue($user, $id);

        return $user;
    }

    private function vote(mixed $subject, ?User $as, string $attribute = OwnerVoter::OWNER): int
    {
        $token = null === $as ? new NullToken() : new UsernamePasswordToken($as, 'main', $as->getRoles());

        return (new OwnerVoter())->vote($token, $subject, [$attribute]);
    }

    public function testOwnerIsGranted(): void
    {
        $owner = $this->user(1);
        // Inna instancja tego samego użytkownika (np. z tokenu JWT) — liczy się ID.
        $activity = (new Activity())->setUser($this->user(1));

        self::assertSame(VoterInterface::ACCESS_GRANTED, $this->vote($activity, $owner));
    }

    public function testOtherUserIsDenied(): void
    {
        $activity = (new Activity())->setUser($this->user(1));

        self::assertSame(VoterInterface::ACCESS_DENIED, $this->vote($activity, $this->user(2)));
    }

    public function testAnonymousIsDenied(): void
    {
        $activity = (new Activity())->setUser($this->user(1));

        self::assertSame(VoterInterface::ACCESS_DENIED, $this->vote($activity, null));
    }

    public function testAbstainsOnOtherAttributesAndSubjects(): void
    {
        $activity = (new Activity())->setUser($this->user(1));

        self::assertSame(VoterInterface::ACCESS_ABSTAIN, $this->vote($activity, $this->user(1), 'EDIT'));
        self::assertSame(VoterInterface::ACCESS_ABSTAIN, $this->vote(new \stdClass(), $this->user(1)));
    }
}
