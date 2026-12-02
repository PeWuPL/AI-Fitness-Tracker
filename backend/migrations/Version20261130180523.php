<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261130180523 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Aktywność: godzina rozpoczęcia, tytuł i miary zamiast wartości/notatki; forma ćwiczenia bez jednostki.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE aktywnosc_nowa (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, data_rozpoczecia DATETIME NOT NULL, tytul VARCHAR(100) DEFAULT NULL, dystans_km NUMERIC(7, 2) DEFAULT NULL, czas_trwania_s INTEGER DEFAULT NULL, tempo_s_na_km INTEGER DEFAULT NULL, tetno INTEGER DEFAULT NULL, vo2_max NUMERIC(4, 1) DEFAULT NULL, kroki INTEGER DEFAULT NULL, spalone_kalorie NUMERIC(8, 2) DEFAULT NULL, uzytkownik_id INTEGER NOT NULL, forma_cwiczenia_id INTEGER NOT NULL, CONSTRAINT FK_17B3BFB031D6FDE9 FOREIGN KEY (uzytkownik_id) REFERENCES uzytkownik (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE, CONSTRAINT FK_17B3BFB07A8480D6 FOREIGN KEY (forma_cwiczenia_id) REFERENCES forma_cwiczenia (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)');
        // Zachowuje istniejące wpisy: data -> północ danego dnia; wartość i notatka są odrzucane.
        $this->addSql("INSERT INTO aktywnosc_nowa (id, data_rozpoczecia, kroki, spalone_kalorie, uzytkownik_id, forma_cwiczenia_id) SELECT id, data || ' 00:00:00', kroki, spalone_kalorie, uzytkownik_id, forma_cwiczenia_id FROM aktywnosc");
        $this->addSql('DROP TABLE aktywnosc');
        $this->addSql('ALTER TABLE aktywnosc_nowa RENAME TO aktywnosc');
        $this->addSql('CREATE INDEX IDX_17B3BFB031D6FDE9 ON aktywnosc (uzytkownik_id)');
        $this->addSql('CREATE INDEX IDX_17B3BFB07A8480D6 ON aktywnosc (forma_cwiczenia_id)');
        $this->addSql('ALTER TABLE forma_cwiczenia DROP COLUMN jednostka');
    }

    public function down(Schema $schema): void
    {
        $this->addSql("ALTER TABLE forma_cwiczenia ADD COLUMN jednostka VARCHAR(30) NOT NULL DEFAULT ''");
        $this->addSql('CREATE TABLE aktywnosc_stara (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, data DATE NOT NULL, wartosc NUMERIC(10, 2) NOT NULL, kroki INTEGER DEFAULT NULL, spalone_kalorie NUMERIC(8, 2) DEFAULT NULL, notatka CLOB DEFAULT NULL, uzytkownik_id INTEGER NOT NULL, forma_cwiczenia_id INTEGER NOT NULL, CONSTRAINT FK_17B3BFB031D6FDE9 FOREIGN KEY (uzytkownik_id) REFERENCES uzytkownik (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE, CONSTRAINT FK_17B3BFB07A8480D6 FOREIGN KEY (forma_cwiczenia_id) REFERENCES forma_cwiczenia (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql("INSERT INTO aktywnosc_stara (id, data, wartosc, kroki, spalone_kalorie, uzytkownik_id, forma_cwiczenia_id) SELECT id, substr(data_rozpoczecia, 1, 10), 0, kroki, spalone_kalorie, uzytkownik_id, forma_cwiczenia_id FROM aktywnosc");
        $this->addSql('DROP TABLE aktywnosc');
        $this->addSql('ALTER TABLE aktywnosc_stara RENAME TO aktywnosc');
        $this->addSql('CREATE INDEX IDX_17B3BFB031D6FDE9 ON aktywnosc (uzytkownik_id)');
        $this->addSql('CREATE INDEX IDX_17B3BFB07A8480D6 ON aktywnosc (forma_cwiczenia_id)');
    }
}
