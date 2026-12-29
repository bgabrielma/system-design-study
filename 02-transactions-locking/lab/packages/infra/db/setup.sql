CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    tickets_left INT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id uuid NOT NULL,
    buyer_id uuid NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id),
    FOREIGN KEY (buyer_id) REFERENCES users(id)
);

-- seed data

-- Users: Ana and Bob

INSERT INTO users (name) VALUES ('Ana');
INSERT INTO users (name) VALUES ('Bob');

-- Events: F1 Race, ID auto generated
INSERT INTO events (name, tickets_left) VALUES ('F1 Race', 1);