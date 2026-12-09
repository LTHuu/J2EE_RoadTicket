-- Demo data for the road_ticket Spring Boot project (MySQL 8+).
-- Import after the backend has created/updated its tables (spring.jpa.hibernate.ddl-auto=update).
-- Demo password for every account below: Demo1234!
-- This seed is intended for an empty demo database. IDs are explicit for readable relationships.
USE railway;
SET NAMES utf8mb4;
-- Older databases may have a MySQL ENUM that does not contain VNPAY.
ALTER TABLE payments
    MODIFY COLUMN method VARCHAR(32) NOT NULL;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE payments;
TRUNCATE TABLE tickets;
TRUNCATE TABLE bookings;
TRUNCATE TABLE passengers;
TRUNCATE TABLE trip_staff;
TRUNCATE TABLE trips;
TRUNCATE TABLE stop_point;
TRUNCATE TABLE seats;
TRUNCATE TABLE vehicles;
TRUNCATE TABLE routes;
TRUNCATE TABLE user_companies;
TRUNCATE TABLE bus_companies;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO users (id,email,phone,password,username,role,email_verified,provider) VALUES
(1,'demo.driver@roadticket.local','0900000001','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-driver','STAFF',1,'LOCAL'),
(2,'demo.assistant@roadticket.local','0900000002','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-assistant','STAFF',1,'LOCAL'),
(3,'demo.company1@roadticket.local','0900000003','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-company1','BUSCOMPANY',1,'LOCAL'),
(4,'demo.company2@roadticket.local','0900000004','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-company2','BUSCOMPANY',1,'LOCAL'),
(5,'demo.customer1@roadticket.local','0910000001','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-customer1','CUSTOMER',1,'LOCAL'),
(6,'demo.customer2@roadticket.local','0910000002','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-customer2','CUSTOMER',1,'LOCAL'),
(7,'demo.customer3@roadticket.local','0910000003','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-customer3','CUSTOMER',1,'LOCAL');

INSERT INTO bus_companies (id,name,description,code,hotline,email,address,status) VALUES
(1,'Nhà xe Sao Việt','Nhà xe demo tuyến Bắc - Nam','DEMO-SV','19001234','sv@roadticket.local','Hà Nội','ACTIVE'),
(2,'Nhà xe Thành Bưởi','Nhà xe demo miền Nam','DEMO-TB','19001905','tb@roadticket.local','TP. Hồ Chí Minh','ACTIVE');
INSERT INTO user_companies (id,user_id,company_id,position,active) VALUES
(1,3,1,'MANAGER',1),(2,4,2,'MANAGER',1),(3,1,1,'DRIVER',1),(4,2,1,'BUS_ASSISTANT',1);

INSERT INTO routes (id,departure_location,arrival_location,distance_km,estimated_duration_minutes,active,bus_company_id) VALUES
(1,'Hà Nội','Hải Phòng',120,120,1,1),(2,'Hà Nội','Quảng Ninh',170,180,1,1),
(3,'TP. Hồ Chí Minh','Đà Lạt',300,420,1,2),(4,'TP. Hồ Chí Minh','Cần Thơ',170,210,1,2),
(5,'Đà Nẵng','Huế',105,150,1,1),(6,'Đà Nẵng','Quy Nhơn',325,390,1,2);
INSERT INTO stop_point (id,route_id,name,address,sequence_number,active) VALUES
(1,1,'Bến xe Mỹ Đình','Nam Từ Liêm, Hà Nội',1,1),(2,1,'Bến xe Niệm Nghĩa','Lê Chân, Hải Phòng',2,1),
(3,2,'Bến xe Mỹ Đình','Nam Từ Liêm, Hà Nội',1,1),(4,2,'Bến xe Bãi Cháy','Hạ Long, Quảng Ninh',2,1),
(5,3,'Bến xe Miền Đông','Bình Thạnh, TP.HCM',1,1),(6,3,'Bến xe liên tỉnh Đà Lạt','Đà Lạt, Lâm Đồng',2,1),
(7,4,'Bến xe Miền Tây','Bình Tân, TP.HCM',1,1),(8,4,'Bến xe Trung tâm Cần Thơ','Ninh Kiều, Cần Thơ',2,1),
(9,5,'Bến xe Đà Nẵng','Thanh Khê, Đà Nẵng',1,1),(10,5,'Bến xe phía Nam Huế','An Hòa, Huế',2,1),
(11,6,'Bến xe Đà Nẵng','Thanh Khê, Đà Nẵng',1,1),(12,6,'Bến xe Quy Nhơn','Quy Nhơn, Bình Định',2,1);

INSERT INTO vehicles (id,company_id,license_plate,name,type,seat_capacity,active) VALUES
(1,1,'29A-12345','Sao Việt giường nằm 01','SLEEPER',34,1),(2,1,'29B-23456','Sao Việt ghế ngồi 02','SEATER',34,1),
(3,2,'50B-67890','Thành Bưởi limousine 01','LIMOUSINE',18,1),(4,2,'51A-78901','Thành Bưởi giường nằm 02','SLEEPER',34,1);
-- Seats are intentionally populated for the first 10 positions of each vehicle.
INSERT INTO seats (id,vehicle_id,seat_number,floor,active) VALUES
(1,1,'A01',1,1),(2,1,'A02',1,1),(3,1,'A03',1,1),(4,1,'A04',1,1),(5,1,'A05',1,1),(6,1,'A06',1,1),(7,1,'A07',1,1),(8,1,'A08',1,1),(9,1,'A09',1,1),(10,1,'A10',1,1),
(11,2,'A01',1,1),(12,2,'A02',1,1),(13,2,'A03',1,1),(14,2,'A04',1,1),(15,2,'A05',1,1),(16,2,'A06',1,1),(17,2,'A07',1,1),(18,2,'A08',1,1),(19,2,'A09',1,1),(20,2,'A10',1,1),
(21,3,'A01',1,1),(22,3,'A02',1,1),(23,3,'A03',1,1),(24,3,'A04',1,1),(25,3,'A05',1,1),(26,3,'A06',1,1),(27,3,'A07',1,1),(28,3,'A08',1,1),(29,3,'A09',1,1),(30,3,'A10',1,1),
(31,4,'A01',1,1),(32,4,'A02',1,1),(33,4,'A03',1,1),(34,4,'A04',1,1),(35,4,'A05',1,1),(36,4,'A06',1,1),(37,4,'A07',1,1),(38,4,'A08',1,1),(39,4,'A09',1,1),(40,4,'A10',1,1);

-- Dates are relative to import time, so upcoming trips remain searchable whenever this is loaded.
INSERT INTO trips (id,route_id,vehicle_id,departure_time,arrival_time,ticket_price,status) VALUES
(1,1,1,DATE_ADD(CURRENT_DATE,INTERVAL 1 DAY)+INTERVAL 6 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 1 DAY)+INTERVAL 8 HOUR,180000,'SCHEDULED'),
(2,1,2,DATE_ADD(CURRENT_DATE,INTERVAL 1 DAY)+INTERVAL 10 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 1 DAY)+INTERVAL 12 HOUR,175000,'SCHEDULED'),
(3,2,1,DATE_ADD(CURRENT_DATE,INTERVAL 2 DAY)+INTERVAL 7 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 2 DAY)+INTERVAL 10 HOUR,220000,'SCHEDULED'),
(4,2,2,DATE_ADD(CURRENT_DATE,INTERVAL 3 DAY)+INTERVAL 14 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 3 DAY)+INTERVAL 17 HOUR,210000,'SCHEDULED'),
(5,3,3,DATE_ADD(CURRENT_DATE,INTERVAL 1 DAY)+INTERVAL 18 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 2 DAY)+INTERVAL 1 HOUR,350000,'SCHEDULED'),
(6,3,4,DATE_ADD(CURRENT_DATE,INTERVAL 2 DAY)+INTERVAL 22 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 3 DAY)+INTERVAL 5 HOUR,340000,'SCHEDULED'),
(7,4,3,DATE_ADD(CURRENT_DATE,INTERVAL 3 DAY)+INTERVAL 6 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 3 DAY)+INTERVAL 9 HOUR,150000,'SCHEDULED'),
(8,4,4,DATE_ADD(CURRENT_DATE,INTERVAL 4 DAY)+INTERVAL 13 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 4 DAY)+INTERVAL 16 HOUR,145000,'SCHEDULED'),
(9,5,1,DATE_ADD(CURRENT_DATE,INTERVAL 2 DAY)+INTERVAL 8 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 2 DAY)+INTERVAL 10 HOUR+ INTERVAL 30 MINUTE,90000,'SCHEDULED'),
(10,5,2,DATE_ADD(CURRENT_DATE,INTERVAL 4 DAY)+INTERVAL 16 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 4 DAY)+INTERVAL 18 HOUR+ INTERVAL 30 MINUTE,95000,'SCHEDULED'),
(11,6,3,DATE_ADD(CURRENT_DATE,INTERVAL 3 DAY)+INTERVAL 20 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 4 DAY)+INTERVAL 2 HOUR+ INTERVAL 30 MINUTE,280000,'SCHEDULED'),
(12,6,4,DATE_ADD(CURRENT_DATE,INTERVAL 5 DAY)+INTERVAL 5 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 5 DAY)+INTERVAL 11 HOUR+ INTERVAL 30 MINUTE,275000,'SCHEDULED');
INSERT INTO trip_staff (id,trip_id,user_company_id,position) VALUES
(1,1,3,'DRIVER'),(2,1,4,'BUS_ASSISTANT'),(3,2,3,'DRIVER'),(4,2,4,'BUS_ASSISTANT'),
(5,3,3,'DRIVER'),(6,3,4,'BUS_ASSISTANT'),(7,4,3,'DRIVER'),(8,4,4,'BUS_ASSISTANT');

INSERT INTO passengers (id,full_name,phone,email,identity_number) VALUES
(1,'Nguyễn Minh Anh','0981000001','customer1@example.local','DEMO-PAX-001'),
(2,'Trần Quốc Bảo','0981000002','customer2@example.local','DEMO-PAX-002'),
(3,'Lê Thu Hà','0981000003','customer3@example.local','DEMO-PAX-003'),
(4,'Phạm Gia Huy','0981000004','customer1@example.local','DEMO-PAX-004'),
(5,'Hoàng Bảo Vy','0981000005','customer2@example.local','DEMO-PAX-005'),
(6,'Võ Khánh Linh','0981000006','customer3@example.local','DEMO-PAX-006'),
(7,'Đặng Thanh Tùng','0981000007','customer1@example.local','DEMO-PAX-007'),
(8,'Ngô Mai Chi','0981000008','customer2@example.local','DEMO-PAX-008'),
(9,'Bùi Đức Long','0981000009','customer3@example.local','DEMO-PAX-009'),
(10,'Đỗ Phương Thảo','0981000010','customer1@example.local','DEMO-PAX-010'),
(11,'Vũ Hoàng Nam','0981000011','customer2@example.local','DEMO-PAX-011'),
(12,'Phan Ngọc Anh','0981000012','customer3@example.local','DEMO-PAX-012');
INSERT INTO bookings (id,booking_code,user_id,contact_name,contact_phone,contact_email,total_amount,status,created_at,expires_at) VALUES
(1,'DEMO-BOOK-0001',5,'Nguyễn Minh Anh','0981000001','demo.customer1@roadticket.local',180000,'CONFIRMED',NOW(),NULL),
(2,'DEMO-BOOK-0002',6,'Trần Quốc Bảo','0981000002','demo.customer2@roadticket.local',175000,'CONFIRMED',NOW(),NULL),
(3,'DEMO-BOOK-0003',7,'Lê Thu Hà','0981000003','demo.customer3@roadticket.local',220000,'CONFIRMED',NOW(),NULL),
(4,'DEMO-BOOK-0004',5,'Phạm Gia Huy','0981000004','demo.customer1@roadticket.local',210000,'PENDING',NOW(),DATE_ADD(NOW(),INTERVAL 15 MINUTE)),
(5,'DEMO-BOOK-0005',6,'Hoàng Bảo Vy','0981000005','demo.customer2@roadticket.local',350000,'CONFIRMED',NOW(),NULL),
(6,'DEMO-BOOK-0006',7,'Võ Khánh Linh','0981000006','demo.customer3@roadticket.local',340000,'CONFIRMED',NOW(),NULL),
(7,'DEMO-BOOK-0007',5,'Đặng Thanh Tùng','0981000007','demo.customer1@roadticket.local',150000,'CONFIRMED',NOW(),NULL),
(8,'DEMO-BOOK-0008',6,'Ngô Mai Chi','0981000008','demo.customer2@roadticket.local',145000,'PENDING',NOW(),DATE_ADD(NOW(),INTERVAL 15 MINUTE)),
(9,'DEMO-BOOK-0009',7,'Bùi Đức Long','0981000009','demo.customer3@roadticket.local',90000,'CONFIRMED',NOW(),NULL),
(10,'DEMO-BOOK-0010',5,'Đỗ Phương Thảo','0981000010','demo.customer1@roadticket.local',95000,'CONFIRMED',NOW(),NULL),
(11,'DEMO-BOOK-0011',6,'Vũ Hoàng Nam','0981000011','demo.customer2@roadticket.local',280000,'CANCELLED',NOW(),NULL),
(12,'DEMO-BOOK-0012',7,'Phan Ngọc Anh','0981000012','demo.customer3@roadticket.local',275000,'CONFIRMED',NOW(),NULL);
INSERT INTO tickets (id,ticket_code,booking_id,trip_id,seat_id,passenger_id,price,status,pickup_location,dropoff_location) VALUES
(1,'DEMO-TICKET-0001',1,1,1,1,180000,'CONFIRMED','Hà Nội','Hải Phòng'),
(2,'DEMO-TICKET-0002',2,2,11,2,175000,'CONFIRMED','Hà Nội','Hải Phòng'),
(3,'DEMO-TICKET-0003',3,3,2,3,220000,'CONFIRMED','Hà Nội','Quảng Ninh'),
(4,'DEMO-TICKET-0004',4,4,12,4,210000,'RESERVED','Hà Nội','Quảng Ninh'),
(5,'DEMO-TICKET-0005',5,5,21,5,350000,'CONFIRMED','TP. Hồ Chí Minh','Đà Lạt'),
(6,'DEMO-TICKET-0006',6,6,31,6,340000,'CONFIRMED','TP. Hồ Chí Minh','Đà Lạt'),
(7,'DEMO-TICKET-0007',7,7,22,7,150000,'CONFIRMED','TP. Hồ Chí Minh','Cần Thơ'),
(8,'DEMO-TICKET-0008',8,8,32,8,145000,'RESERVED','TP. Hồ Chí Minh','Cần Thơ'),
(9,'DEMO-TICKET-0009',9,9,3,9,90000,'CONFIRMED','Đà Nẵng','Huế'),
(10,'DEMO-TICKET-0010',10,10,13,10,95000,'CONFIRMED','Đà Nẵng','Huế'),
(11,'DEMO-TICKET-0011',11,11,23,11,280000,'CANCELLED','Đà Nẵng','Quy Nhơn'),
(12,'DEMO-TICKET-0012',12,12,33,12,275000,'CONFIRMED','Đà Nẵng','Quy Nhơn');
INSERT INTO payments (id,booking_id,amount,method,status,transaction_reference,created_at,paid_at) VALUES
(1,1,180000,'BANK_TRANSFER','SUCCESS','DEMO-PAY-0001',NOW(),NOW()),(2,2,175000,'E_WALLET','SUCCESS','DEMO-PAY-0002',NOW(),NOW()),
(3,3,220000,'CARD','SUCCESS','DEMO-PAY-0003',NOW(),NOW()),(4,4,210000,'VNPAY','PENDING','DEMO-PAY-0004',NOW(),NULL),
(5,5,350000,'E_WALLET','SUCCESS','DEMO-PAY-0005',NOW(),NOW()),(6,6,340000,'CASH','SUCCESS','DEMO-PAY-0006',NOW(),NOW()),
(7,7,150000,'BANK_TRANSFER','SUCCESS','DEMO-PAY-0007',NOW(),NOW()),(8,8,145000,'CARD','PENDING','DEMO-PAY-0008',NOW(),NULL),
(9,9,90000,'CASH','SUCCESS','DEMO-PAY-0009',NOW(),NOW()),(10,10,95000,'E_WALLET','SUCCESS','DEMO-PAY-0010',NOW(),NOW()),
(11,11,280000,'BANK_TRANSFER','REFUNDED','DEMO-PAY-0011',NOW(),NOW()),(12,12,275000,'CARD','SUCCESS','DEMO-PAY-0012',NOW(),NOW());

-- Login accounts: demo.driver, demo.assistant, demo.company1, demo.company2,
-- demo.customer1, demo.customer2, demo.customer3 (use each full email above).

-- Extended demo data: three more bus companies, six staff, and fifteen routes/trips.
-- Run after the base seed above. Demo password for every new account: Demo1234!
INSERT INTO users (id,email,phone,password,username,role,email_verified,provider) VALUES
(8,'demo.company3@roadticket.local','0900000008','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-company3','BUSCOMPANY',1,'LOCAL'),
(9,'demo.company4@roadticket.local','0900000009','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-company4','BUSCOMPANY',1,'LOCAL'),
(10,'demo.company5@roadticket.local','0900000010','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-company5','BUSCOMPANY',1,'LOCAL'),
(11,'demo.driver2@roadticket.local','0900000011','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-driver2','STAFF',1,'LOCAL'),
(12,'demo.assistant2@roadticket.local','0900000012','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-assistant2','STAFF',1,'LOCAL'),
(13,'demo.driver3@roadticket.local','0900000013','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-driver3','STAFF',1,'LOCAL'),
(14,'demo.assistant3@roadticket.local','0900000014','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-assistant3','STAFF',1,'LOCAL'),
(15,'demo.driver4@roadticket.local','0900000015','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-driver4','STAFF',1,'LOCAL'),
(16,'demo.assistant4@roadticket.local','0900000016','$2a$10$AxuiYpZf4R/szc2v7QnPHOwQ/DZ2OMxqXnJTpXeB9uPB5S5P5W.9a','demo-assistant4','STAFF',1,'LOCAL');

INSERT INTO bus_companies (id,name,description,code,hotline,email,address,status) VALUES
(3,'Nhà xe Phương Trang','Nhà xe phục vụ tuyến miền Trung và miền Nam','DEMO-PT','19006067','pt@roadticket.local','TP. Hồ Chí Minh','ACTIVE'),
(4,'Nhà xe Hoàng Long','Nhà xe vận tải hành khách đường dài','DEMO-HL','19006789','hl@roadticket.local','Hải Phòng','ACTIVE'),
(5,'Nhà xe Futa Express','Nhà xe vận tải liên tỉnh','DEMO-FE','19005555','fe@roadticket.local','Đà Nẵng','ACTIVE');

INSERT INTO user_companies (id,user_id,company_id,position,active) VALUES
(5,8,3,'MANAGER',1),(6,9,4,'MANAGER',1),(7,10,5,'MANAGER',1),
(8,11,3,'DRIVER',1),(9,12,3,'BUS_ASSISTANT',1),
(10,13,4,'DRIVER',1),(11,14,4,'BUS_ASSISTANT',1),
(12,15,5,'DRIVER',1),(13,16,5,'BUS_ASSISTANT',1);

INSERT INTO routes (id,departure_location,arrival_location,distance_km,estimated_duration_minutes,active,bus_company_id) VALUES
(7,'Hà Nội','Ninh Bình',95,120,1,3),(8,'Hà Nội','Lào Cai',290,360,1,3),
(9,'Hà Nội','Thanh Hóa',160,180,1,3),(10,'Hà Nội','Vinh',300,360,1,3),
(11,'TP. Hồ Chí Minh','Vũng Tàu',100,150,1,3),
(12,'TP. Hồ Chí Minh','Phan Thiết',200,240,1,4),
(13,'TP. Hồ Chí Minh','Buôn Ma Thuột',350,420,1,4),
(14,'Đà Nẵng','Quảng Ngãi',130,180,1,4),(15,'Đà Nẵng','Đồng Hới',270,330,1,4),
(16,'Huế','Đà Nẵng',100,150,1,4),
(17,'Cần Thơ','Châu Đốc',120,180,1,5),(18,'Cần Thơ','Rạch Giá',120,180,1,5),
(19,'Hải Phòng','Hạ Long',80,120,1,5),(20,'Nha Trang','Đà Lạt',135,210,1,5),
(21,'Quy Nhơn','Đà Nẵng',320,390,1,5);

INSERT INTO stop_point (id,route_id,name,address,sequence_number,active) VALUES
(13,7,'Bến xe Giáp Bát','Hoàng Mai, Hà Nội',1,1),(14,7,'Bến xe Ninh Bình','Ninh Bình',2,1),
(15,8,'Bến xe Mỹ Đình','Nam Từ Liêm, Hà Nội',1,1),(16,8,'Bến xe Lào Cai','Lào Cai',2,1),
(17,9,'Bến xe Nước Ngầm','Hoàng Mai, Hà Nội',1,1),(18,9,'Bến xe Thanh Hóa','Thanh Hóa',2,1),
(19,10,'Bến xe Mỹ Đình','Nam Từ Liêm, Hà Nội',1,1),(20,10,'Bến xe Bắc Vinh','Nghệ An',2,1),
(21,11,'Bến xe Miền Đông','Bình Thạnh, TP.HCM',1,1),(22,11,'Bến xe Vũng Tàu','Vũng Tàu',2,1),
(23,12,'Bến xe Miền Đông','Bình Thạnh, TP.HCM',1,1),(24,12,'Bến xe Phan Thiết','Bình Thuận',2,1),
(25,13,'Bến xe Miền Đông','Bình Thạnh, TP.HCM',1,1),(26,13,'Bến xe Buôn Ma Thuột','Đắk Lắk',2,1),
(27,14,'Bến xe Đà Nẵng','Thanh Khê, Đà Nẵng',1,1),(28,14,'Bến xe Quảng Ngãi','Quảng Ngãi',2,1),
(29,15,'Bến xe Đà Nẵng','Thanh Khê, Đà Nẵng',1,1),(30,15,'Bến xe Đồng Hới','Quảng Bình',2,1),
(31,16,'Bến xe Huế','Huế',1,1),(32,16,'Bến xe Đà Nẵng','Thanh Khê, Đà Nẵng',2,1),
(33,17,'Bến xe Cần Thơ','Ninh Kiều, Cần Thơ',1,1),(34,17,'Bến xe Châu Đốc','An Giang',2,1),
(35,18,'Bến xe Cần Thơ','Ninh Kiều, Cần Thơ',1,1),(36,18,'Bến xe Rạch Giá','Kiên Giang',2,1),
(37,19,'Bến xe Niệm Nghĩa','Lê Chân, Hải Phòng',1,1),(38,19,'Bến xe Bãi Cháy','Hạ Long, Quảng Ninh',2,1),
(39,20,'Bến xe Nha Trang','Khánh Hòa',1,1),(40,20,'Bến xe Đà Lạt','Lâm Đồng',2,1),
(41,21,'Bến xe Quy Nhơn','Bình Định',1,1),(42,21,'Bến xe Đà Nẵng','Thanh Khê, Đà Nẵng',2,1);

INSERT INTO vehicles (id,company_id,license_plate,name,type,seat_capacity,active) VALUES
(5,3,'51B-11111','Phương Trang giường nằm 01','SLEEPER',34,1),
(6,3,'51B-22222','Phương Trang limousine 01','LIMOUSINE',18,1),
(7,3,'51B-33333','Phương Trang ghế ngồi 01','SEATER',34,1),
(8,4,'15B-44444','Hoàng Long giường nằm 01','SLEEPER',34,1),
(9,4,'15B-55555','Hoàng Long giường nằm 02','SLEEPER',34,1),
(10,4,'15B-66666','Hoàng Long limousine 01','LIMOUSINE',18,1),
(11,5,'43B-77777','Futa giường nằm 01','SLEEPER',34,1),
(12,5,'43B-88888','Futa ghế ngồi 01','SEATER',34,1),
(13,5,'43B-99999','Futa limousine 01','LIMOUSINE',18,1);

INSERT INTO seats (id,vehicle_id,seat_number,floor,active)
WITH RECURSIVE seat_numbers AS (
    SELECT 1 AS n
    UNION ALL
    SELECT n + 1 FROM seat_numbers WHERE n < 10
)
SELECT 40 + ((v.id - 5) * 10) + s.n, v.id, CONCAT('A', LPAD(s.n, 2, '0')), 1, 1
FROM vehicles v
CROSS JOIN seat_numbers s
WHERE v.id BETWEEN 5 AND 13;

INSERT INTO trips (id,route_id,vehicle_id,departure_time,arrival_time,ticket_price,status) VALUES
(13,7,5,DATE_ADD(CURRENT_DATE,INTERVAL 1 DAY)+INTERVAL 6 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 1 DAY)+INTERVAL 8 HOUR,120000,'SCHEDULED'),
(14,8,6,DATE_ADD(CURRENT_DATE,INTERVAL 2 DAY)+INTERVAL 7 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 2 DAY)+INTERVAL 13 HOUR,300000,'SCHEDULED'),
(15,9,7,DATE_ADD(CURRENT_DATE,INTERVAL 3 DAY)+INTERVAL 8 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 3 DAY)+INTERVAL 11 HOUR,180000,'SCHEDULED'),
(16,10,8,DATE_ADD(CURRENT_DATE,INTERVAL 4 DAY)+INTERVAL 9 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 4 DAY)+INTERVAL 15 HOUR,280000,'SCHEDULED'),
(17,11,9,DATE_ADD(CURRENT_DATE,INTERVAL 5 DAY)+INTERVAL 6 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 5 DAY)+INTERVAL 8 HOUR,150000,'SCHEDULED'),
(18,12,10,DATE_ADD(CURRENT_DATE,INTERVAL 6 DAY)+INTERVAL 7 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 6 DAY)+INTERVAL 11 HOUR,200000,'SCHEDULED'),
(19,13,8,DATE_ADD(CURRENT_DATE,INTERVAL 7 DAY)+INTERVAL 20 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 8 DAY)+INTERVAL 3 HOUR,320000,'SCHEDULED'),
(20,14,9,DATE_ADD(CURRENT_DATE,INTERVAL 8 DAY)+INTERVAL 8 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 8 DAY)+INTERVAL 11 HOUR,140000,'SCHEDULED'),
(21,15,10,DATE_ADD(CURRENT_DATE,INTERVAL 9 DAY)+INTERVAL 7 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 9 DAY)+INTERVAL 12 HOUR,250000,'SCHEDULED'),
(22,16,8,DATE_ADD(CURRENT_DATE,INTERVAL 10 DAY)+INTERVAL 9 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 10 DAY)+INTERVAL 11 HOUR,100000,'SCHEDULED'),
(23,17,11,DATE_ADD(CURRENT_DATE,INTERVAL 11 DAY)+INTERVAL 6 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 11 DAY)+INTERVAL 9 HOUR,160000,'SCHEDULED'),
(24,18,12,DATE_ADD(CURRENT_DATE,INTERVAL 12 DAY)+INTERVAL 7 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 12 DAY)+INTERVAL 10 HOUR,170000,'SCHEDULED'),
(25,19,13,DATE_ADD(CURRENT_DATE,INTERVAL 13 DAY)+INTERVAL 8 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 13 DAY)+INTERVAL 10 HOUR,110000,'SCHEDULED'),
(26,20,11,DATE_ADD(CURRENT_DATE,INTERVAL 14 DAY)+INTERVAL 21 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 15 DAY)+INTERVAL 1 HOUR,230000,'SCHEDULED'),
(27,21,12,DATE_ADD(CURRENT_DATE,INTERVAL 15 DAY)+INTERVAL 7 HOUR,DATE_ADD(CURRENT_DATE,INTERVAL 15 DAY)+INTERVAL 13 HOUR,290000,'SCHEDULED');

INSERT INTO trip_staff (id,trip_id,user_company_id,position) VALUES
(9,13,8,'DRIVER'),(10,13,9,'BUS_ASSISTANT'),(11,14,8,'DRIVER'),(12,14,9,'BUS_ASSISTANT'),
(13,15,8,'DRIVER'),(14,15,9,'BUS_ASSISTANT'),(15,16,10,'DRIVER'),(16,16,11,'BUS_ASSISTANT'),
(17,17,10,'DRIVER'),(18,17,11,'BUS_ASSISTANT'),(19,18,10,'DRIVER'),(20,18,11,'BUS_ASSISTANT'),
(21,19,10,'DRIVER'),(22,19,11,'BUS_ASSISTANT'),(23,20,10,'DRIVER'),(24,20,11,'BUS_ASSISTANT'),
(25,21,10,'DRIVER'),(26,21,11,'BUS_ASSISTANT'),(27,22,10,'DRIVER'),(28,22,11,'BUS_ASSISTANT'),
(29,23,12,'DRIVER'),(30,23,13,'BUS_ASSISTANT'),(31,24,12,'DRIVER'),(32,24,13,'BUS_ASSISTANT'),
(33,25,12,'DRIVER'),(34,25,13,'BUS_ASSISTANT'),(35,26,12,'DRIVER'),(36,26,13,'BUS_ASSISTANT'),
(37,27,12,'DRIVER'),(38,27,13,'BUS_ASSISTANT');

INSERT INTO passengers (id,full_name,phone,email,identity_number) VALUES
(13,'Nguyễn Hoàng Phúc','0982000013','p13@example.local','DEMO-PAX-013'),
(14,'Trần Minh Khang','0982000014','p14@example.local','DEMO-PAX-014'),
(15,'Lê Ngọc Hân','0982000015','p15@example.local','DEMO-PAX-015'),
(16,'Phạm Quốc Việt','0982000016','p16@example.local','DEMO-PAX-016'),
(17,'Hoàng Minh Đức','0982000017','p17@example.local','DEMO-PAX-017'),
(18,'Võ Thanh Trúc','0982000018','p18@example.local','DEMO-PAX-018'),
(19,'Đặng Gia Bảo','0982000019','p19@example.local','DEMO-PAX-019'),
(20,'Ngô Thùy Dương','0982000020','p20@example.local','DEMO-PAX-020'),
(21,'Bùi Thành Đạt','0982000021','p21@example.local','DEMO-PAX-021'),
(22,'Đỗ Khánh Ngân','0982000022','p22@example.local','DEMO-PAX-022'),
(23,'Vũ Minh Quân','0982000023','p23@example.local','DEMO-PAX-023'),
(24,'Phan Hoài An','0982000024','p24@example.local','DEMO-PAX-024'),
(25,'Đinh Quốc Huy','0982000025','p25@example.local','DEMO-PAX-025'),
(26,'Mai Phương Linh','0982000026','p26@example.local','DEMO-PAX-026'),
(27,'Trương Anh Tú','0982000027','p27@example.local','DEMO-PAX-027');

INSERT INTO bookings (id,booking_code,user_id,contact_name,contact_phone,contact_email,total_amount,status,created_at,expires_at) VALUES
(13,'DEMO-BOOK-0013',5,'Nguyễn Hoàng Phúc','0982000013','demo.customer1@roadticket.local',120000,'CONFIRMED',NOW(),NULL),
(14,'DEMO-BOOK-0014',6,'Trần Minh Khang','0982000014','demo.customer2@roadticket.local',300000,'CONFIRMED',NOW(),NULL),
(15,'DEMO-BOOK-0015',7,'Lê Ngọc Hân','0982000015','demo.customer3@roadticket.local',180000,'CONFIRMED',NOW(),NULL),
(16,'DEMO-BOOK-0016',5,'Phạm Quốc Việt','0982000016','demo.customer1@roadticket.local',280000,'PENDING',NOW(),DATE_ADD(NOW(),INTERVAL 15 MINUTE)),
(17,'DEMO-BOOK-0017',6,'Hoàng Minh Đức','0982000017','demo.customer2@roadticket.local',150000,'CONFIRMED',NOW(),NULL),
(18,'DEMO-BOOK-0018',7,'Võ Thanh Trúc','0982000018','demo.customer3@roadticket.local',200000,'CONFIRMED',NOW(),NULL),
(19,'DEMO-BOOK-0019',5,'Đặng Gia Bảo','0982000019','demo.customer1@roadticket.local',320000,'CONFIRMED',NOW(),NULL),
(20,'DEMO-BOOK-0020',6,'Ngô Thùy Dương','0982000020','demo.customer2@roadticket.local',140000,'CONFIRMED',NOW(),NULL),
(21,'DEMO-BOOK-0021',7,'Bùi Thành Đạt','0982000021','demo.customer3@roadticket.local',250000,'CONFIRMED',NOW(),NULL),
(22,'DEMO-BOOK-0022',5,'Đỗ Khánh Ngân','0982000022','demo.customer1@roadticket.local',100000,'PENDING',NOW(),DATE_ADD(NOW(),INTERVAL 15 MINUTE)),
(23,'DEMO-BOOK-0023',6,'Vũ Minh Quân','0982000023','demo.customer2@roadticket.local',160000,'CONFIRMED',NOW(),NULL),
(24,'DEMO-BOOK-0024',7,'Phan Hoài An','0982000024','demo.customer3@roadticket.local',170000,'CONFIRMED',NOW(),NULL),
(25,'DEMO-BOOK-0025',5,'Đinh Quốc Huy','0982000025','demo.customer1@roadticket.local',110000,'CONFIRMED',NOW(),NULL),
(26,'DEMO-BOOK-0026',6,'Mai Phương Linh','0982000026','demo.customer2@roadticket.local',230000,'CONFIRMED',NOW(),NULL),
(27,'DEMO-BOOK-0027',7,'Trương Anh Tú','0982000027','demo.customer3@roadticket.local',290000,'CONFIRMED',NOW(),NULL);

INSERT INTO tickets (id,ticket_code,booking_id,trip_id,seat_id,passenger_id,price,status,pickup_location,dropoff_location) VALUES
(13,'DEMO-TICKET-0013',13,13,41,13,120000,'CONFIRMED','Hà Nội','Ninh Bình'),
(14,'DEMO-TICKET-0014',14,14,52,14,300000,'CONFIRMED','Hà Nội','Lào Cai'),
(15,'DEMO-TICKET-0015',15,15,63,15,180000,'CONFIRMED','Hà Nội','Thanh Hóa'),
(16,'DEMO-TICKET-0016',16,16,74,16,280000,'RESERVED','Hà Nội','Vinh'),
(17,'DEMO-TICKET-0017',17,17,85,17,150000,'CONFIRMED','TP. Hồ Chí Minh','Vũng Tàu'),
(18,'DEMO-TICKET-0018',18,18,96,18,200000,'CONFIRMED','TP. Hồ Chí Minh','Phan Thiết'),
(19,'DEMO-TICKET-0019',19,19,77,19,320000,'CONFIRMED','TP. Hồ Chí Minh','Buôn Ma Thuột'),
(20,'DEMO-TICKET-0020',20,20,88,20,140000,'CONFIRMED','Đà Nẵng','Quảng Ngãi'),
(21,'DEMO-TICKET-0021',21,21,99,21,250000,'CONFIRMED','Đà Nẵng','Đồng Hới'),
(22,'DEMO-TICKET-0022',22,22,71,22,100000,'RESERVED','Huế','Đà Nẵng'),
(23,'DEMO-TICKET-0023',23,23,101,23,160000,'CONFIRMED','Cần Thơ','Châu Đốc'),
(24,'DEMO-TICKET-0024',24,24,112,24,170000,'CONFIRMED','Cần Thơ','Rạch Giá'),
(25,'DEMO-TICKET-0025',25,25,123,25,110000,'CONFIRMED','Hải Phòng','Hạ Long'),
(26,'DEMO-TICKET-0026',26,26,111,26,230000,'CONFIRMED','Nha Trang','Đà Lạt'),
(27,'DEMO-TICKET-0027',27,27,122,27,290000,'CONFIRMED','Quy Nhơn','Đà Nẵng');

INSERT INTO payments (id,booking_id,amount,method,status,transaction_reference,created_at,paid_at) VALUES
(13,13,120000,'BANK_TRANSFER','SUCCESS','DEMO-PAY-0013',NOW(),NOW()),
(14,14,300000,'E_WALLET','SUCCESS','DEMO-PAY-0014',NOW(),NOW()),
(15,15,180000,'CARD','SUCCESS','DEMO-PAY-0015',NOW(),NOW()),
(16,16,280000,'BANK_TRANSFER','PENDING','DEMO-PAY-0016',NOW(),NULL),
(17,17,150000,'CASH','SUCCESS','DEMO-PAY-0017',NOW(),NOW()),
(18,18,200000,'E_WALLET','SUCCESS','DEMO-PAY-0018',NOW(),NOW()),
(19,19,320000,'CARD','SUCCESS','DEMO-PAY-0019',NOW(),NOW()),
(20,20,140000,'BANK_TRANSFER','SUCCESS','DEMO-PAY-0020',NOW(),NOW()),
(21,21,250000,'CASH','SUCCESS','DEMO-PAY-0021',NOW(),NOW()),
(22,22,100000,'CARD','PENDING','DEMO-PAY-0022',NOW(),NULL),
(23,23,160000,'E_WALLET','SUCCESS','DEMO-PAY-0023',NOW(),NOW()),
(24,24,170000,'BANK_TRANSFER','SUCCESS','DEMO-PAY-0024',NOW(),NOW()),
(25,25,110000,'CASH','SUCCESS','DEMO-PAY-0025',NOW(),NOW()),
(26,26,230000,'CARD','SUCCESS','DEMO-PAY-0026',NOW(),NOW()),
(27,27,290000,'E_WALLET','SUCCESS','DEMO-PAY-0027',NOW(),NOW());

-- Summary counts after loading both the base seed and this extended seed.
SELECT COUNT(*) AS total_users FROM users;
SELECT COUNT(*) AS total_companies FROM bus_companies;
SELECT COUNT(*) AS total_routes FROM routes;
SELECT COUNT(*) AS total_vehicles FROM vehicles;
SELECT COUNT(*) AS total_seats FROM seats;
SELECT COUNT(*) AS total_trips FROM trips;
SELECT COUNT(*) AS total_bookings FROM bookings;
SELECT COUNT(*) AS total_tickets FROM tickets;
SELECT COUNT(*) AS total_payments FROM payments;

