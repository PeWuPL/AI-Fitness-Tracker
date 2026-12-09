<?php

namespace App\Tests\Api;

use App\Entity\Activity;
use App\Entity\ExerciseType;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/** Wymóg logowania dla /api, tylko własne dane (UŻ-2), wylogowanie. */
final class AccessControlTest extends WebTestCase
{
    use ResetDatabaseTrait;
    use CsrfTestTrait;

    private const PASSWORD = 'Haslo1234';

    private KernelBrowser $client;
    private int $aliceActivityId;
    private int $bobActivityId;
    private int $bobExerciseTypeId;

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $this->resetDatabase();
        self::getContainer()->get('cache.rate_limiter')->clear();

        $em = self::getContainer()->get(EntityManagerInterface::class);
        [$aliceActivity] = $this->createUserWithActivity($em, 'ala@example.com', 'Bieganie');
        [$bobActivity, $bobType] = $this->createUserWithActivity($em, 'bob@example.com', 'Rower');
        $em->flush();

        $this->aliceActivityId = (int) $aliceActivity->getId();
        $this->bobActivityId = (int) $bobActivity->getId();
        $this->bobExerciseTypeId = (int) $bobType->getId();
    }

    /** @return array{Activity, ExerciseType} */
    private function createUserWithActivity(EntityManagerInterface $em, string $email, string $typeName): array
    {
        $user = (new User())->setEmail($email);
        $user->setPassword(self::getContainer()->get(UserPasswordHasherInterface::class)->hashPassword($user, self::PASSWORD));
        $type = (new ExerciseType())->setUser($user)->setName($typeName)->setChartType('line');
        $activity = (new Activity())->setUser($user)->setExerciseType($type)
            ->setDate(new \DateTimeImmutable('-1 day'))->setSteps(1000);

        $em->persist($user);
        $em->persist($type);
        $em->persist($activity);

        return [$activity, $type];
    }

    private function login(string $email): void
    {
        $this->client->request('POST', '/api/login', server: [
            'CONTENT_TYPE' => 'application/json',
        ] + $this->csrfHeader($this->client),
            content: json_encode(['email' => $email, 'password' => self::PASSWORD], JSON_THROW_ON_ERROR));
        self::assertResponseIsSuccessful();
    }

    /** @return array<mixed> */
    private function getJson(string $uri): array
    {
        $this->client->request('GET', $uri, server: ['HTTP_ACCEPT' => 'application/json']);

        return json_decode((string) $this->client->getResponse()->getContent(), true) ?? [];
    }

    public function testApiRequiresLogin(): void
    {
        $this->getJson('/api/activities');
        self::assertResponseStatusCodeSame(401);

        $this->getJson('/api/exercise_types');
        self::assertResponseStatusCodeSame(401);
    }

    public function testApiDocsArePublic(): void
    {
        $this->client->request('GET', '/api/docs', server: ['HTTP_ACCEPT' => 'application/vnd.openapi+json']);
        self::assertResponseIsSuccessful();
    }

    public function testListsContainOnlyOwnData(): void
    {
        $this->login('ala@example.com');

        $activities = $this->getJson('/api/activities');
        self::assertResponseIsSuccessful();
        self::assertSame([$this->aliceActivityId], array_column($activities, 'id'));

        $types = $this->getJson('/api/exercise_types');
        self::assertSame(['Bieganie'], array_column($types, 'name'));
    }

    public function testOwnItemIsVisible(): void
    {
        $this->login('ala@example.com');

        $this->getJson('/api/activities/'.$this->aliceActivityId);
        self::assertResponseIsSuccessful();
    }

    public function testOtherUsersItemsAreNotFound(): void
    {
        $this->login('ala@example.com');

        $this->getJson('/api/activities/'.$this->bobActivityId);
        self::assertResponseStatusCodeSame(404);

        $this->getJson('/api/exercise_types/'.$this->bobExerciseTypeId);
        self::assertResponseStatusCodeSame(404);
    }

    public function testLogoutClearsCookieAndBlocksToken(): void
    {
        $this->login('ala@example.com');
        $token = $this->client->getCookieJar()->get('BEARER')?->getValue();
        self::assertNotNull($token);

        $this->client->request('POST', '/api/logout', server: $this->csrfHeader($this->client));
        self::assertResponseStatusCodeSame(204);
        self::assertNull($this->client->getCookieJar()->get('BEARER'), 'Ciasteczko usunięte.');

        // Ten sam token podany ponownie (np. skopiowany) jest już nieważny.
        $this->client->getCookieJar()->set(new \Symfony\Component\BrowserKit\Cookie('BEARER', $token));
        $this->getJson('/api/activities');
        self::assertResponseStatusCodeSame(401);
    }

    public function testLogoutWithoutLoginIsHarmless(): void
    {
        $this->client->request('POST', '/api/logout', server: $this->csrfHeader($this->client));
        self::assertResponseStatusCodeSame(204);
    }
}
