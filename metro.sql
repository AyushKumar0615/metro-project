USE metro;
CREATE TABLE users (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    f_name       VARCHAR(100) NOT NULL,
    email        VARCHAR(100) NOT NULL UNIQUE,
    pass         VARCHAR(255) NOT NULL,
    phone        VARCHAR(15),
    role         ENUM('passenger', 'admin') DEFAULT 'passenger',
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE stations (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    s_name           VARCHAR(100) NOT NULL,
    s_code           VARCHAR(10)  NOT NULL UNIQUE,
    line             ENUM('Purple', 'Green') NOT NULL,
    sequence_order   INT NOT NULL,
    zone             INT NOT NULL DEFAULT 1,
    is_interchange   BOOLEAN DEFAULT FALSE
);

CREATE TABLE trains (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    train_number     VARCHAR(20) NOT NULL UNIQUE,
    line             ENUM('Purple', 'Green') NOT NULL,
    curr_station_id  INT,
    next_station_id  INT,
    direction        ENUM('forward', 'backward') DEFAULT 'forward',
    status           ENUM('active', 'inactive', 'maintenance') DEFAULT 'active',
    FOREIGN KEY (curr_station_id) REFERENCES stations(id),
    FOREIGN KEY (next_station_id) REFERENCES stations(id)
);

CREATE TABLE schedules (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    train_id     INT NOT NULL,
    station_id   INT NOT NULL,
    arrival_time TIME NOT NULL,
    dept_time    TIME NOT NULL,
    stop_order   INT NOT NULL,
    FOREIGN KEY (train_id)   REFERENCES trains(id)   ON DELETE CASCADE,
    FOREIGN KEY (station_id) REFERENCES stations(id) ON DELETE CASCADE
);

CREATE TABLE smart_cards (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL UNIQUE,
    card_number VARCHAR(20) NOT NULL UNIQUE,
    balance     DECIMAL(10,2) DEFAULT 0.00,
    issued_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE tickets (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    user_id          INT NOT NULL,
    source_stat_id   INT NOT NULL,
    dest_stat_id     INT NOT NULL,
    fare             DECIMAL(10,2) NOT NULL,
    passenger_count  INT DEFAULT 1,
    travel_date      DATE,
    payment_method   ENUM('smart_card', 'online') DEFAULT 'smart_card',
    status           ENUM('booked', 'used', 'cancelled') DEFAULT 'booked',
    booked_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)        REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (source_stat_id) REFERENCES stations(id),
    FOREIGN KEY (dest_stat_id)   REFERENCES stations(id)
);

CREATE TABLE recharges (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    smart_card_id   INT NOT NULL,
    user_id         INT NOT NULL,
    amount          DECIMAL(10,2) NOT NULL,
    txn_id          VARCHAR(50) UNIQUE,
    payment_method  ENUM('UPI', 'card', 'net_banking', 'wallet') DEFAULT 'UPI',
    payment_status  ENUM('success', 'failed', 'pending') DEFAULT 'success',
    recharged_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (smart_card_id) REFERENCES smart_cards(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)       REFERENCES users(id)        ON DELETE CASCADE
);

CREATE TABLE coach_occupancy (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    train_id        INT NOT NULL,
    coach_number    INT NOT NULL,
    occupancy_count INT DEFAULT 0,
    capacity        INT DEFAULT 50,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (train_id) REFERENCES trains(id) ON DELETE CASCADE,
    UNIQUE KEY unique_coach (train_id, coach_number)
);
INSERT INTO users (f_name, email, pass, phone, role) VALUES
('Metro Admin', 'admin@nammametro.in', '$2b$10$examplehashedpassword123', '9000000000', 'admin'),
('Tanish',  'tanish@gmail.com',  '$2b$10$examplehashedpassword456', '9876543210', 'passenger'),
('Ayush','ayush@gmail.com',   '$2b$10$examplehashedpassword789', '9123456780', 'passenger');



INSERT INTO stations (s_name, s_code, line, sequence_order, zone, is_interchange) VALUES
('Baiyappanahalli',            'P01', 'Purple', 1,  1, FALSE),
('Swami Vivekananda Road',     'P02', 'Purple', 2,  1, FALSE),
('Indiranagar',                'P03', 'Purple', 3,  1, FALSE),
('Halasuru',                   'P04', 'Purple', 4,  1, FALSE),
('Trinity',                    'P05', 'Purple', 5,  1, FALSE),
('MG Road',                    'P06', 'Purple', 6,  1, FALSE),
('Cubbon Park',                'P07', 'Purple', 7,  1, FALSE),
('Vidhana Soudha',             'P08', 'Purple', 8,  1, FALSE),
('Sir M Visvesvaraya',         'P09', 'Purple', 9,  1, FALSE),
('Majestic (KSR)',             'P10', 'Purple', 10, 1, TRUE),  
('City Railway Station',       'P11', 'Purple', 11, 2, FALSE),
('Magadi Road',                'P12', 'Purple', 12, 2, FALSE),
('Hosahalli',                  'P13', 'Purple', 13, 2, FALSE),
('Vijayanagar',                'P14', 'Purple', 14, 2, FALSE),
('Attiguppe',                  'P15', 'Purple', 15, 2, FALSE),
('Deepanjali Nagar',           'P16', 'Purple', 16, 2, FALSE),
('Mysuru Road',                'P17', 'Purple', 17, 2, FALSE),
('Pantarapalya Nayandahalli',  'P18', 'Purple', 18, 3, FALSE),
('Pattanagere',                'P19', 'Purple', 19, 3, FALSE),
('Kengeri Bus Terminal',       'P20', 'Purple', 20, 3, FALSE),
('Kengeri',                    'P21', 'Purple', 21, 3, FALSE),
('Challaghatta',               'P22', 'Purple', 22, 3, FALSE);

INSERT INTO stations (s_name, s_code, line, sequence_order, zone, is_interchange) VALUES
('Nagasandra',          'G01', 'Green', 1,  1, FALSE),
('Dasarahalli',         'G02', 'Green', 2,  1, FALSE),
('Jalahalli',           'G03', 'Green', 3,  1, FALSE),
('Peenya Industry',     'G04', 'Green', 4,  1, FALSE),
('Peenya',              'G05', 'Green', 5,  1, FALSE),
('Goraguntepalya',      'G06', 'Green', 6,  1, FALSE),
('Yeshwanthpur',        'G07', 'Green', 7,  1, FALSE),
('Sandal Soap Factory', 'G08', 'Green', 8,  1, FALSE),
('Mahalakshmi',         'G09', 'Green', 9,  1, FALSE),
('Rajajinagar',         'G10', 'Green', 10, 1, FALSE),
('Kuvempu Road',        'G11', 'Green', 11, 1, FALSE),
('Srirampura',          'G12', 'Green', 12, 1, FALSE),
('Mantri Square Sampige Road', 'G13', 'Green', 13, 1, FALSE),
('Majestic (KSR)',      'G14', 'Green', 14, 1, TRUE),  
('Chickpete',           'G15', 'Green', 15, 1, FALSE),
('Krishna Rajendra Market', 'G16', 'Green', 16, 2, FALSE),
('National College',    'G17', 'Green', 17, 2, FALSE),
('Lalbagh',             'G18', 'Green', 18, 2, FALSE),
('South End Circle',    'G19', 'Green', 19, 2, FALSE),
('Jayanagar',           'G20', 'Green', 20, 2, FALSE),
('RV Road',             'G21', 'Green', 21, 2, FALSE),
('Silk Institute',      'G22', 'Green', 22, 3, FALSE);


INSERT INTO trains (train_number, line, curr_station_id, next_station_id, direction, status) VALUES
('NM-P-101', 'Purple', 1,  2,  'forward',  'active'),   
('NM-P-102', 'Purple', 22, 21, 'backward', 'active'),   
('NM-G-201', 'Green',  23, 24, 'forward',  'active'),   
('NM-G-202', 'Green',  44, 43, 'backward', 'active'),   
('NM-P-103', 'Purple', 10, 11, 'forward',  'active'),   
('NM-G-203', 'Green',  36, 35, 'backward', 'inactive'); 


INSERT INTO schedules (train_id, station_id, arrival_time, dept_time, stop_order) VALUES
(1,  1,  '06:00:00', '06:01:00', 1),
(1,  2,  '06:05:00', '06:06:00', 2),
(1,  3,  '06:10:00', '06:11:00', 3),
(1,  4,  '06:14:00', '06:15:00', 4),
(1,  5,  '06:18:00', '06:19:00', 5),
(1,  6,  '06:22:00', '06:23:00', 6),
(1,  7,  '06:26:00', '06:27:00', 7),
(1,  8,  '06:30:00', '06:31:00', 8),
(1,  9,  '06:34:00', '06:35:00', 9),
(1,  10, '06:38:00', '06:40:00', 10),
(1,  11, '06:44:00', '06:45:00', 11),
(1,  12, '06:49:00', '06:50:00', 12),
(1,  13, '06:54:00', '06:55:00', 13),
(1,  14, '06:59:00', '07:00:00', 14),
(1,  15, '07:04:00', '07:05:00', 15),
(1,  16, '07:09:00', '07:10:00', 16),
(1,  17, '07:14:00', '07:15:00', 17),
(1,  18, '07:20:00', '07:21:00', 18),
(1,  19, '07:26:00', '07:27:00', 19),
(1,  20, '07:32:00', '07:33:00', 20),
(1,  21, '07:37:00', '07:38:00', 21),
(1,  22, '07:42:00', '07:43:00', 22);

INSERT INTO schedules (train_id, station_id, arrival_time, dept_time, stop_order) VALUES
(3,  23, '06:00:00', '06:01:00', 1),
(3,  24, '06:05:00', '06:06:00', 2),
(3,  25, '06:10:00', '06:11:00', 3),
(3,  26, '06:14:00', '06:15:00', 4),
(3,  27, '06:18:00', '06:19:00', 5),
(3,  28, '06:22:00', '06:23:00', 6),
(3,  29, '06:26:00', '06:27:00', 7),
(3,  30, '06:30:00', '06:31:00', 8),
(3,  31, '06:34:00', '06:35:00', 9),
(3,  32, '06:38:00', '06:39:00', 10),
(3,  33, '06:43:00', '06:44:00', 11),
(3,  34, '06:48:00', '06:49:00', 12),
(3,  35, '06:53:00', '06:54:00', 13),
(3,  36, '06:58:00', '07:00:00', 14), 
(3,  37, '07:04:00', '07:05:00', 15),
(3,  38, '07:09:00', '07:10:00', 16),
(3,  39, '07:14:00', '07:15:00', 17),
(3,  40, '07:19:00', '07:20:00', 18),
(3,  41, '07:24:00', '07:25:00', 19),
(3,  42, '07:29:00', '07:30:00', 20),
(3,  43, '07:34:00', '07:35:00', 21),
(3,  44, '07:39:00', '07:40:00', 22);



INSERT INTO smart_cards (user_id, card_number, balance) VALUES
(1, 'NM-00000001', 500.00),
(2, 'NM-12345678', 250.00),
(3, 'NM-87654321', 100.00);

INSERT INTO coach_occupancy (train_id, coach_number, occupancy_count, capacity) VALUES
(1, 1, 30, 50), (1, 2, 45, 50), (1, 3, 20, 50),
(1, 4, 48, 50), (1, 5, 15, 50), (1, 6, 35, 50);


INSERT INTO coach_occupancy (train_id, coach_number, occupancy_count, capacity) VALUES
(2, 1, 10, 50), (2, 2, 22, 50), (2, 3, 40, 50),
(2, 4, 18, 50), (2, 5, 50, 50), (2, 6, 28, 50);


INSERT INTO coach_occupancy (train_id, coach_number, occupancy_count, capacity) VALUES
(3, 1, 38, 50), (3, 2, 12, 50), (3, 3, 44, 50),
(3, 4, 25, 50), (3, 5, 33, 50), (3, 6, 8,  50);


INSERT INTO coach_occupancy (train_id, coach_number, occupancy_count, capacity) VALUES
(4, 1, 20, 50), (4, 2, 40, 50), (4, 3, 15, 50),
(4, 4, 42, 50), (4, 5, 7,  50), (4, 6, 30, 50);


INSERT INTO coach_occupancy (train_id, coach_number, occupancy_count, capacity) VALUES
(5, 1, 5,  50), (5, 2, 18, 50), (5, 3, 35, 50),
(5, 4, 12, 50), (5, 5, 27, 50), (5, 6, 44, 50);

INSERT INTO tickets (user_id, source_stat_id, dest_stat_id, fare, passenger_count, travel_date, payment_method, status) VALUES
(2, 3, 10, 30.00, 1, CURDATE(), 'smart_card', 'used'),
(2, 1, 17, 50.00, 2, CURDATE(), 'online',     'booked'),
(3, 23, 36, 40.00, 1, CURDATE(), 'smart_card', 'booked');

INSERT INTO recharges (smart_card_id, user_id, amount, txn_id, payment_method, payment_status) VALUES
(2, 2, 500.00, 'TXN-20250601-0001', 'UPI',    'success'),
(2, 2, 200.00, 'TXN-20250602-0002', 'card',   'success'),
(3, 3, 100.00, 'TXN-20250602-0003', 'wallet', 'success');

CREATE VIEW v_live_trains AS
SELECT
    t.id,
    t.train_number,
    t.line,
    t.direction,
    t.status,
    cs.s_name AS current_station,
    cs.s_code AS current_code,
    ns.s_name AS next_station,
    ns.s_code AS next_code
FROM trains t
LEFT JOIN stations cs ON t.curr_station_id = cs.id
LEFT JOIN stations ns ON t.next_station_id = ns.id;


CREATE VIEW v_coach_occupancy AS
SELECT
    co.train_id,
    t.train_number,
    co.coach_number,
    co.occupancy_count,
    co.capacity,
    ROUND((co.occupancy_count / co.capacity) * 100, 1) AS occupancy_pct
FROM coach_occupancy co
JOIN trains t ON co.train_id = t.id
ORDER BY co.train_id, co.coach_number;

CREATE VIEW v_revenue_summary AS
SELECT
    (SELECT COUNT(*) FROM users    WHERE role = 'passenger') AS total_passengers,
    (SELECT COUNT(*) FROM tickets  WHERE status != 'cancelled') AS total_tickets,
    (SELECT COALESCE(SUM(fare), 0) FROM tickets WHERE status != 'cancelled') AS ticket_revenue,
    (SELECT COALESCE(SUM(amount), 0) FROM recharges WHERE payment_status = 'success') AS recharge_revenue,
    (SELECT COUNT(*) FROM trains   WHERE status = 'active') AS active_trains,
    (SELECT COUNT(*) FROM stations) AS total_stations;
UPDATE users SET pass = '$2b$10$g6hw2Q/BRtkHLSVEOo84bOdmAzqkGPk/rtwiikJiA.4.2mKHZxQEi' WHERE email = 'admin@nammametro.in';