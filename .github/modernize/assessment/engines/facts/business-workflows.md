# Core Business Workflows

RoadTicket lets customers find coach trips, reserve seats, and pay for tickets. Bus companies schedule trips and manage vehicles and staff, while staff use assigned-trip information to check passengers in.

## Domain Entities

| Entity | Service / Bounded Context | Business description | Key relationships |
| --- | --- | --- | --- |
| `User` | Identity and access | Account that signs in with a role such as CUSTOMER, ADMIN, STAFF, or BUSCOMPANY. | A customer can own bookings; staff can be linked to a company and assigned to trips. |
| `BusCompany` | Company operations | Bus operator that publishes routes, vehicles, and trips. | Owns or operates routes and vehicles; its trips are shown to customers. |
| `Route` | Company operations | Origin-to-destination path offered by a company. | Has ordered `StopPoint` entries and is used by `TripInfo`. |
| `StopPoint` | Company operations | Pickup point available on a route. | Belongs to a route and can be selected during checkout. |
| `Vehicle` | Fleet | Bus used to operate a trip. | Belongs to a company and provides `Seat` capacity. |
| `TripInfo` | Trip scheduling | A dated departure using a route and vehicle, with a ticket price. | Uses a `Route` and `Vehicle`; may have `TripStaff` assignments and `Ticket` records. |
| `Seat` | Fleet and inventory | A bookable place on a vehicle. | Belongs to a vehicle and is allocated to a ticket for a trip. |
| `Booking` | Booking and payment | Customer reservation that groups tickets and tracks payment deadline/status. | Can belong to a customer and contains one or more `Ticket` records and `Payment` attempts. |
| `Passenger` | Booking and ticketing | Person travelling on a ticket. | Referenced by ticket records created during checkout. |
| `Ticket` | Booking and ticketing | Travel entitlement for a passenger, trip, and seat. | Belongs to a booking and trip; status progresses through reservation, confirmation, use, or cancellation. |
| `Payment` | Payment | Record of a payment attempt for a booking. | Belongs to a booking and stores the payment provider outcome. |
| `TripStaff` | Staff dispatch | Assignment of a company staff member to a trip and position. | Links a staff user to a `TripInfo`; required before the staff member can see or check in passengers. |

## Service-to-Domain Mapping

RoadTicket is a single Spring Boot backend rather than a set of independently deployed business services. React pages call its REST controllers; controllers delegate to business services and repositories. VNPAY is the external payment provider.

| Service / component | Domain context | Owned or coordinated data | External dependencies |
| --- | --- | --- | --- |
| [`AuthService.java`](../../../../../backend/backend/src/main/java/backend/backend/service/AuthService.java), `JwtService` | Identity and access | User sign-in and token identity | Google sign-in is optional. |
| [`BookingService.java`](../../../../../backend/backend/src/main/java/backend/backend/service/BookingService.java), `SeatService`, `TicketService` | Booking and ticketing | Passenger, booking, ticket, seat availability | Booking, trip, seat, and ticket repositories. |
| [`PaymentService.java`](../../../../../backend/backend/src/main/java/backend/backend/service/PaymentService.java), `VnpayService` | Payment | Payment attempts and confirmation of booking/tickets | VNPAY hosted payment page, IPN, and return callbacks. |
| [`CompanyOperationService.java`](../../../../../backend/backend/src/main/java/backend/backend/service/CompanyOperationService.java), `VehicleSeatService` | Company operations and fleet | Company profile, routes/stops, vehicles/seats, company trips, counter sales, statistics | Company, route, vehicle, trip, booking, and ticket repositories. |
| [`TripInfoService.java`](../../../../../backend/backend/src/main/java/backend/backend/service/TripInfoService.java) | Trip operations | Public/assigned trip data, passenger lists, check-in ticket status | Trip, assignment, and ticket repositories. |
| [`TripStaffService.java`](../../../../../backend/backend/src/main/java/backend/backend/service/TripStaffService.java), `UBComService` | Staff dispatch | Company membership and trip assignments | User, company-link, and trip-assignment repositories. |
| [`UserService.java`](../../../../../backend/backend/src/main/java/backend/backend/service/UserService.java), `BusCompanyService`, `VehicleService`, `TripInfoService`, `TicketService` | Administration | Admin CRUD for users, operators, vehicles, trips, and tickets | Corresponding repositories. |

## Demo Walkthrough by Role

### Before the demo

For a complete end-to-end demonstration, prepare one active bus company, a linked BUSCOMPANY account, an active route with at least one stop, a vehicle with seats synchronized, a future trip, and an active STAFF account linked to the company and assigned to that trip. The customer flow should create a confirmed booking before the staff check-in step. VNPAY payment requires valid backend VNPAY configuration; otherwise demonstrate the booking hold and explain that the payment step is configuration-dependent.

Backend roles declared in `UserRole` are `CUSTOMER`, `ADMIN`, `STAFF`, and `BUSCOMPANY`. For the staff demo, use `STAFF`; `DRIVER` and `CONDUCTOR` are not backend enum roles.

### Customer

1. Sign in as a customer. The app returns the customer to `/`; the navbar exposes booking and **Vé của tôi**.
   - Frontend: [LoginForm.jsx](../../../../../frontend/src/features/auth/components/LoginForm.jsx), [App.jsx](../../../../../frontend/src/App.jsx), [roleConfig.js](../../../../../frontend/src/config/roleConfig.js).
   - Backend: [AuthController.java](../../../../../backend/backend/src/main/java/backend/backend/controller/AuthController.java), `AuthService`, `JwtService`.
2. On the home page, filter trips by origin, destination, or date. Choose a future trip with seats available; the page loads seats and pickup stops.
   - Frontend: [Home.jsx](../../../../../frontend/src/pages/Home.jsx), [booking/api.js](../../../../../frontend/src/features/booking/api.js).
   - Backend: [TripInfoController.java](../../../../../backend/backend/src/main/java/backend/backend/controller/TripInfoController.java), `TripInfoService`, `SeatController`, `SeatService`, `StopPointController`.
3. Choose the seat count and pickup point, enter passenger name and phone, then submit **Giữ ghế**. Show the booking code, ticket code, and expiry time.
   - Frontend: `HomePage.submitBooking`.
   - Backend: [BookingController.java](../../../../../backend/backend/src/main/java/backend/backend/controller/BookingController.java), `BookingService.checkout`, `TicketService`, `SeatService`.
4. If payment configuration is ready, select **Thanh toán bằng VNPAY**, complete the sandbox payment, and wait for the result page to show success. If payment is not configured, stop after the successful hold.
   - Frontend: [PaymentResult.jsx](../../../../../frontend/src/features/payment/pages/PaymentResult.jsx), [booking/api.js](../../../../../frontend/src/features/booking/api.js).
   - Backend: [VnpayController.java](../../../../../backend/backend/src/main/java/backend/backend/controller/VnpayController.java), `PaymentService`, `VnpayService`.
5. Open **Vé của tôi**, search/filter the booking, and show its confirmed status and ticket details. Do not cancel a confirmed booking during the demo.
   - Frontend: [MyTickets.jsx](../../../../../frontend/src/features/tickets/pages/MyTickets.jsx).
   - Backend: `BookingController.getMyBookings`, `BookingService.getMyBookings`.

### Admin

1. Sign in as ADMIN and show the dashboard totals and upcoming trips.
   - Frontend: [AdminDashboard.jsx](../../../../../frontend/src/features/admin/pages/AdminDashboard.jsx), `App.AdminRoute`.
   - Backend: `UserController`, `BusCompanyController`, `TripInfoController`, `VehicleController`, `TicketController`.
2. Open **Người dùng**. Demonstrate the user list and role control; if preparing the demo environment, create or update a test STAFF/BUSCOMPANY account.
   - Frontend: [UserManagement.jsx](../../../../../frontend/src/features/admin/pages/UserManagement.jsx), [AdminCrudPage.jsx](../../../../../frontend/src/features/admin/components/AdminCrudPage.jsx), [admin/api.js](../../../../../frontend/src/features/admin/api.js).
   - Backend: [UserController.java](../../../../../backend/backend/src/main/java/backend/backend/controller/UserController.java), `UserService`.
3. Open the **Phân nhân viên** tab and link the test staff account to the bus company. This is a prerequisite for the company to assign that staff member to a trip.
   - Frontend: [StaffAssignmentsTab.jsx](../../../../../frontend/src/features/admin/pages/StaffAssignmentsTab.jsx).
   - Backend: [UBComController.java](../../../../../backend/backend/src/main/java/backend/backend/controller/UBComController.java), `UBComService`.
4. If test data is missing, use **Nhà xe**, **Phương tiện**, and **Chuyến đi** to add the required records. Use test records only; the trip needs an active route and vehicle before customers can book it.
   - Frontend: [CompanyManagement.jsx](../../../../../frontend/src/features/admin/pages/CompanyManagement.jsx), [VehicleManagement.jsx](../../../../../frontend/src/features/admin/pages/VehicleManagement.jsx), [TripManagement.jsx](../../../../../frontend/src/features/admin/pages/TripManagement.jsx), `AdminCrudPage`.
   - Backend: `BusCompanyController`/`BusCompanyService`, `VehicleController`/`VehicleService`, `TripInfoController`/`TripInfoService`.
5. Open **Vé** to show system-wide ticket management. Avoid changing or deleting a real demo ticket.
   - Frontend: [TicketList.jsx](../../../../../frontend/src/features/tickets/pages/TicketList.jsx).
   - Backend: `TicketController`, `TicketService`.

### Bus company

1. Sign in as BUSCOMPANY. The home route opens the ticket list; use the navbar to visit trips, routes, vehicles, staff, statistics, and company profile.
   - Frontend: [App.jsx](../../../../../frontend/src/App.jsx), [roleConfig.js](../../../../../frontend/src/config/roleConfig.js), [TicketList.jsx](../../../../../frontend/src/features/tickets/pages/TicketList.jsx).
2. In **Tuyến đường**, select or create a route and add an active pickup stop. Use an existing route for a time-saving demo.
   - Frontend: [CompanyRoutesPage.jsx](../../../../../frontend/src/features/company/pages/CompanyRoutesPage.jsx), [company/api.js](../../../../../frontend/src/features/company/api.js).
   - Backend: [CompanyOperationController.java](../../../../../backend/backend/src/main/java/backend/backend/controller/CompanyOperationController.java), `CompanyOperationService`.
3. In **Xe**, show an active vehicle and open its seat layout; synchronize seats if this is a newly created vehicle.
   - Frontend: [CompanyVehiclesPage.jsx](../../../../../frontend/src/features/company/pages/CompanyVehiclesPage.jsx), [CompanyVehicleSeatsPage.jsx](../../../../../frontend/src/features/company/pages/CompanyVehicleSeatsPage.jsx).
   - Backend: `CompanyOperationController`, `CompanyOperationService`, `VehicleSeatService`.
4. In **Chuyến xe**, select or create a future trip using the route and vehicle. This is the trip the customer and staff will use.
   - Frontend: [CompanyTripsPage.jsx](../../../../../frontend/src/features/company/pages/CompanyTripsPage.jsx).
   - Backend: `CompanyOperationController`, `CompanyOperationService`.
5. In **Nhân viên**, open **Phân công chuyến**, select the trip, and assign the linked active staff account.
   - Frontend: [StaffManagement.jsx](../../../../../frontend/src/features/company/pages/StaffManagement.jsx), [company/api.js](../../../../../frontend/src/features/company/api.js).
   - Backend: [TripStaffController.java](../../../../../backend/backend/src/main/java/backend/backend/controller/TripStaffController.java), `TripStaffService`, `UBComService`.
6. After the customer has booked, show the trip's ticket list or statistics. For a live counter-sale or seat-map demonstration, use the separate `/company/tickets` page only if it is part of the planned demo; it is not the standard navbar ticket screen.
   - Frontend: [CompanyStatisticsPage.jsx](../../../../../frontend/src/features/company/pages/CompanyStatisticsPage.jsx), [CompanyTicketManager.jsx](../../../../../frontend/src/features/company/pages/CompanyTicketManager.jsx).
   - Backend: `CompanyOperationController`, `CompanyOperationService`.

### Staff

1. Sign in as STAFF and open **Chuyến được phân công**. Select the prepared trip and show its departure/arrival and stops.
   - Frontend: [AssignedTrips.jsx](../../../../../frontend/src/features/trips/pages/AssignedTrips.jsx), [trips/api.js](../../../../../frontend/src/features/trips/api.js).
   - Backend: `TripInfoController.getMyAssignedTrips`, `TripInfoService.getAssignedTrips`.
2. Select **Xem hành khách** or **Mở check-in**. Search by passenger name, phone, ticket code, or seat; optionally filter by pickup stop.
   - Frontend: [StaffPassengersPage.jsx](../../../../../frontend/src/features/trips/pages/StaffPassengersPage.jsx), [StaffCheckInPage.jsx](../../../../../frontend/src/features/trips/pages/StaffCheckInPage.jsx), [StaffPassengerOperations.jsx](../../../../../frontend/src/features/trips/pages/StaffPassengerOperations.jsx).
   - Backend: `TripInfoController.getAssignedTripPassengers`, `TripInfoService.getAssignedTripPassengers`.
3. Select **Xác nhận lên xe** for the test passenger. Show that the row changes to checked-in and the count updates. The ticket status becomes USED; the action can be toggled back for a correction.
   - Frontend: `StaffPassengerOperations.toggleCheckIn`.
   - Backend: `TripInfoController.updatePassengerCheckIn`, `TripInfoService.updatePassengerCheckIn`.

## Primary Workflows

### Workflow 1: Customer books and pays for a trip

The customer filters available trips, chooses a trip and pickup point, and submits passenger details. `BookingService` validates the trip, stop, and seat availability, creates a passenger, pending booking, and ticket records, and returns a booking code. The customer may then start a VNPAY payment. The VNPAY IPN is the payment confirmation source; on success `PaymentService` updates the payment, booking, and tickets. The customer result page reads the status and the customer can review the booking under My Tickets.

### Workflow 2: Company prepares an operational trip

The company creates or selects a route and stop points, creates a vehicle and synchronizes its seats, schedules a trip, and assigns an active staff member. A staff account must already be linked to the company by an administrator. The resulting trip is visible to customers when it satisfies public-trip availability rules.

### Workflow 3: Staff checks in a passenger

The staff member opens an assigned trip and loads its passengers. The backend verifies that the staff member has an active assignment to the trip before returning passenger data or changing a ticket. A successful check-in changes the ticket status to USED.

### Workflow 4: Admin prepares the operating data

The administrator reviews system totals, manages user roles and bus companies, and maintains vehicles and trips. The administrator links staff users to a company; the company can then assign those users to trips.

## Cross-Service Data Flows

The browser calls one RoadTicket REST backend; there is no internal microservice-to-microservice workflow. Public trip results combine trip, route, vehicle/company, seat availability, and stop-point data. Checkout combines passenger data, booking state, and available seat data to create the booking and tickets.

Payment crosses the application boundary: the backend creates a signed VNPAY URL using the booking amount, VNPAY sends a signed server-to-server IPN, and the browser return page reads the backend payment status by booking code. Payment success confirms the booking and tickets only if the booking is still pending and has not expired.

Staff passenger data is composed from trip assignments and ticket, passenger, seat, and stop information. The company membership and trip assignment determine which staff member may access or update that trip.

## Business Workflow Sequence

<!-- mermaid-checked: every participant uses `participant Id as "Label"`, no \n in aliases/messages/notes, every alt/opt/loop closed by end, no `:` inside any alias -->
```mermaid
sequenceDiagram
    participant Customer as "Customer"
    participant UI as "RoadTicket UI"
    participant BookingController as "Booking Controller"
    participant BookingService as "Booking Service"
    participant VnpayController as "VNPAY Controller"
    participant PaymentService as "Payment Service"
    participant VNPAY as "VNPAY"
    participant Staff as "Assigned Staff"
    participant TripController as "Trip Controller"
    participant TripService as "Trip Service"
    participant DB as "RoadTicket Data"

    Customer->>UI: Select trip, pickup stop, and passenger details
    UI->>BookingController: Submit checkout request
    BookingController->>BookingService: Validate trip, stop, seat count, and customer
    BookingService->>DB: Save passenger, pending booking, and tickets
    DB-->>BookingService: Return booking and ticket codes
    BookingService-->>UI: Return booking code and expiry
    Customer->>UI: Start VNPAY payment
    UI->>VnpayController: Request payment URL for booking
    VnpayController->>PaymentService: Create VNPAY payment
    PaymentService-->>VnpayController: Return signed payment URL
    VnpayController-->>UI: Return signed payment URL
    UI->>VNPAY: Continue to hosted payment
    alt Payment succeeds and booking is still valid
        VNPAY->>VnpayController: Send signed success IPN
        VnpayController->>PaymentService: Verify and process IPN
        PaymentService->>DB: Confirm payment, booking, and tickets
        UI->>VnpayController: Read payment status after return
        VnpayController->>PaymentService: Get booking payment status
        PaymentService-->>VnpayController: Return confirmed status
        VnpayController-->>UI: Return confirmed status
    else Payment fails or customer cancels
        VNPAY->>VnpayController: Redirect with signed failed result
        VnpayController->>PaymentService: Record failed payment return
        PaymentService->>DB: Mark payment attempt failed
        UI->>VnpayController: Read payment status after return
        VnpayController->>PaymentService: Get booking payment status
        PaymentService-->>VnpayController: Return failed or pending status
        VnpayController-->>UI: Return failed or pending status
    end
    Customer->>UI: Open assigned trip passenger check-in
    UI->>TripController: Submit check-in for ticket
    TripController->>TripService: Validate and update check-in
    TripService->>DB: Validate assignment and mark ticket USED
    DB-->>TripService: Return updated ticket
    TripService-->>UI: Show checked-in status
```

## Business Rules & Decision Logic

- **Role access:** `SecurityConfig` restricts admin, company, staff, and customer endpoints. The frontend role gates are in `App` and role-specific navigation is in `roleConfig`.
- **Trip availability:** the customer sees trips that are available for public booking; the trip needs an active route, active vehicle, and bookable seats.
- **Checkout validation:** `BookingService` requires a positive seat count, a valid trip, an active pickup stop on that trip's route, sufficient available seats, and a CUSTOMER account when authenticated.
- **Reservation lifecycle:** checkout creates a PENDING booking with a 15-minute expiry. Expired bookings are expired by `BookingService.expirePendingBookings`; cancelled or expired reservations do not remain active tickets.
- **Payment lifecycle:** only a verified VNPAY callback can confirm payment. Payment success confirms the booking and tickets only while the booking is pending and unexpired. A failed payment may be retried while the booking remains valid.
- **Staff authorization and check-in:** staff must have an active assignment to the selected trip. A cancelled ticket cannot be checked in; a successful check-in changes status to USED.
- **Company assignment dependency:** the staff account must first be linked to the company, then assigned to a trip, before it can list that trip's passengers or check tickets in.
- **Demo safety:** use test accounts and future trips; avoid deleting or cancelling shared data. VNPAY demonstration depends on sandbox credentials and callback URLs being configured.
