<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261130180523 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Schemat bazowy: użytkownik, forma ćwiczenia (bez jednostki), aktywność z godziną rozpoczęcia i miarami, token odświeżania.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE aktywnosc (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, data_rozpoczecia DATETIME NOT NULL, tytul VARCHAR(100) DEFAULT NULL, dystans_km NUMERIC(7, 2) DEFAULT NULL, czas_trwania_s INTEGER DEFAULT NULL, tempo_s_na_km INTEGER DEFAULT NULL, tetno INTEGER DEFAULT NULL, vo2_max NUMERIC(4, 1) DEFAULT NULL, kroki INTEGER DEFAULT NULL, spalone_kalorie NUMERIC(8, 2) DEFAULT NULL, uzytkownik_id INTEGER NOT NULL, forma_cwiczenia_id INTEGER NOT NULL, CONSTRAINT FK_17B3BFB031D6FDE9 FOREIGN KEY (uzytkownik_id) REFERENCES uzytkownik (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE, CONSTRAINT FK_17B3BFB07A8480D6 FOREIGN KEY (forma_cwiczenia_id) REFERENCES forma_cwiczenia (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('CREATE INDEX IDX_17B3BFB031D6FDE9 ON aktywnosc (uzytkownik_id)');
        $this->addSql('CREATE INDEX IDX_17B3BFB07A8480D6 ON aktywnosc (forma_cwiczenia_id)');
        $this->addSql('CREATE TABLE forma_cwiczenia (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, nazwa VARCHAR(100) NOT NULL COLLATE "NOCASE", typ_wykresu VARCHAR(30) NOT NULL, uzytkownik_id INTEGER NOT NULL, CONSTRAINT FK_F822504231D6FDE9 FOREIGN KEY (uzytkownik_id) REFERENCES uzytkownik (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('CREATE UNIQUE INDEX uniq_forma_uzytkownik_nazwa ON forma_cwiczenia (uzytkownik_id, nazwa)');
        $this->addSql('CREATE INDEX IDX_F822504231D6FDE9 ON forma_cwiczenia (uzytkownik_id)');
        $this->addSql('CREATE TABLE token_odswiezania (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, uniewazniony BOOLEAN DEFAULT 0 NOT NULL, token_hash VARCHAR(255) NOT NULL, data_waznosci DATETIME NOT NULL, uzytkownik_id INTEGER NOT NULL, CONSTRAINT FK_8901DAC631D6FDE9 FOREIGN KEY (uzytkownik_id) REFERENCES uzytkownik (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_8901DAC6B3BC57DA ON token_odswiezania (token_hash)');
        $this->addSql('CREATE INDEX IDX_8901DAC631D6FDE9 ON token_odswiezania (uzytkownik_id)');
        $this->addSql('CREATE TABLE uzytkownik (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, email VARCHAR(180) NOT NULL, hash_hasla VARCHAR(255) NOT NULL, status_konta VARCHAR(20) DEFAULT \'active\' NOT NULL, imie VARCHAR(100) DEFAULT NULL, wiek INTEGER DEFAULT NULL, waga NUMERIC(5, 2) DEFAULT NULL, wzrost NUMERIC(5, 2) DEFAULT NULL, data_rejestracji DATETIME NOT NULL, ulubiona_forma_id INTEGER DEFAULT NULL, CONSTRAINT FK_9EF018568B9ADBF4 FOREIGN KEY (ulubiona_forma_id) REFERENCES forma_cwiczenia (id) ON DELETE SET NULL NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_9EF01856E7927C74 ON uzytkownik (email)');
        $this->addSql('CREATE INDEX IDX_9EF018568B9ADBF4 ON uzytkownik (ulubiona_forma_id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE aktywnosc');
        $this->addSql('DROP TABLE forma_cwiczenia');
        $this->addSql('DROP TABLE token_odswiezania');
        $this->addSql('DROP TABLE uzytkownik');
    }
}
