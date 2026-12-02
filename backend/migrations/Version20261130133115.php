<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261130133115 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE aktywnosc (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, data DATE NOT NULL, wartosc NUMERIC(10, 2) NOT NULL, kroki INTEGER DEFAULT NULL, spalone_kalorie NUMERIC(8, 2) DEFAULT NULL, notatka CLOB DEFAULT NULL, uzytkownik_id INTEGER NOT NULL, forma_cwiczenia_id INTEGER NOT NULL, CONSTRAINT FK_17B3BFB031D6FDE9 FOREIGN KEY (uzytkownik_id) REFERENCES uzytkownik (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE, CONSTRAINT FK_17B3BFB07A8480D6 FOREIGN KEY (forma_cwiczenia_id) REFERENCES forma_cwiczenia (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('CREATE INDEX IDX_17B3BFB031D6FDE9 ON aktywnosc (uzytkownik_id)');
        $this->addSql('CREATE INDEX IDX_17B3BFB07A8480D6 ON aktywnosc (forma_cwiczenia_id)');
        $this->addSql('CREATE TABLE forma_cwiczenia (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, nazwa VARCHAR(100) NOT NULL COLLATE "NOCASE", jednostka VARCHAR(30) NOT NULL, typ_wykresu VARCHAR(30) NOT NULL, uzytkownik_id INTEGER NOT NULL, CONSTRAINT FK_F822504231D6FDE9 FOREIGN KEY (uzytkownik_id) REFERENCES uzytkownik (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)');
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
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('DROP TABLE aktywnosc');
        $this->addSql('DROP TABLE forma_cwiczenia');
        $this->addSql('DROP TABLE token_odswiezania');
        $this->addSql('DROP TABLE uzytkownik');
    }
}
