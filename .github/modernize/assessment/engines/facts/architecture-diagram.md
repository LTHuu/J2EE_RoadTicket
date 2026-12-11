# Architecture Diagram

RoadTicket is a React single-page application backed by a Spring Boot REST API. The backend separates HTTP endpoints, business services, persistence, and integrations with MySQL and external providers.

## Application Architecture

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
~~~mermaid
flowchart TD
    subgraph Client["Client"]
        Browser["Web browser"]
        ReactApp["React single-page app"]
    end
    subgraph Backend["Backend - Spring Boot"]
        Security["Spring Security and JWT"]
        Controllers["REST controllers"]
        Services["Business services"]
        JPA["Spring Data JPA"]
    end
    subgraph Storage["Data and files"]
        MySQL[("MySQL")]
        Images[("Local image uploads")]
        Knowledge["Chatbot knowledge files"]
    end
    subgraph Providers["External services"]
        Google["Google Identity Services"]
        SMTP["SMTP server"]
        Gemini["Gemini API"]
    end

    Browser -->|"loads"| ReactApp
    ReactApp -->|"JSON requests and bearer token"| Security
    Security -->|"authorizes"| Controllers
    Controllers -->|"dispatches"| Services
    Services -->|"queries and updates"| JPA
    JPA -->|"JPA and SQL"| MySQL
    Services -->|"stores and serves"| Images
    Services -->|"sends verification mail"| SMTP
    ReactApp -.->|"Google sign-in"| Google
    Services -->|"chat requests"| Gemini
    Services -->|"retrieves context"| Knowledge
~~~

### Technology Stack Summary

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Frontend | React | 18.3.1 | Single-page user interface |
| Frontend tooling | Vite | 6.4.1 | Development server and production build |
| Frontend routing | React Router | 7.18.4 | Client-side page navigation |
| Backend runtime | Java | 21 | Backend runtime |
| Backend framework | Spring Boot | 4.1.2 | REST API and dependency injection |
| Persistence | Spring Data JPA and Hibernate | Managed by Spring Boot | ORM and database access |
| Database | MySQL | Not pinned in project | Relational application data |
| Authentication | Spring Security and JWT | Managed by Spring Boot | Stateless authentication and role checks |
| Email | SMTP | Configurable | Verification and password-change messages |
| Chatbot | Gemini API | Configurable | Responses grounded in local knowledge and trip search |

### Data Storage & External Services

MySQL stores the JPA entities. Bus-company images are saved as files under the configured upload directory and served by the backend; chatbot reference documents are packaged under `resources/knowledge`. Google Identity Services supplies sign-in credentials that the backend verifies, SMTP sends account messages, and the chatbot service calls Gemini while retrieving trip and seat availability from the application database.

### Key Architectural Decisions

- The frontend and backend are separately run applications communicating through JSON REST endpoints; authenticated requests use bearer JWTs.
- The backend uses controller, service, repository, and JPA entity layers, with stateless Spring Security authorization.
- Relational data, uploaded image files, and chatbot knowledge documents are stored separately according to their access patterns.

## Component Relationships

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
~~~mermaid
flowchart LR
    subgraph Presentation["Presentation"]
        cBookingController["BookingController"]
        cAuthController["AuthController"]
        cChatController["ChatController"]
    end
    subgraph Business["Business logic"]
        cBookingService["BookingService"]
        cAuthService["AuthService"]
        cEmailVerificationService["EmailVerificationService"]
        cChatService["ChatService"]
        cTicketService["TicketService"]
        cSeatService["SeatService"]
    end
    subgraph DataAccess["Data access"]
        cBookingRepository["BookingRepository"]
        cTripRepository["TripInfoRepository"]
        cTicketRepository["TicketRepository"]
        cUserRepository["UserRepository"]
        cEmailTokenRepository["EmailVerificationTokenRepository"]
    end
    subgraph Infrastructure["Infrastructure"]
        cSecurity["SecurityConfig"]
        cJwt["JwtService"]
        cEmail["EmailService"]
    end

    cBookingController -->|"delegates"| cBookingService
    cBookingService -->|"reads and writes bookings"| cBookingRepository
    cBookingService -->|"loads trip and stop data"| cTripRepository
    cBookingService -->|"reads and updates tickets"| cTicketRepository
    cBookingService -->|"creates tickets"| cTicketService
    cBookingService -->|"checks seats"| cSeatService
    cAuthController -->|"delegates"| cAuthService
    cAuthService -->|"loads accounts"| cUserRepository
    cAuthService -->|"issues access tokens"| cJwt
    cAuthService -->|"verifies account email"| cEmailVerificationService
    cEmailVerificationService -->|"stores verification tokens"| cEmailTokenRepository
    cEmailVerificationService -->|"sends verification mail"| cEmail
    cChatController -->|"delegates"| cChatService
    cChatService -->|"searches available trips"| cTripRepository
    cSecurity -.->|"protects endpoints"| cBookingController
    cSecurity -.->|"protects endpoints"| cAuthController
    cSecurity -.->|"protects endpoints"| cChatController
~~~

### Component Inventory

| Component | Layer | Type | Responsibility |
| --- | --- | --- | --- |
| `BookingController` | Presentation | REST controller | Exposes checkout, booking lookup, cancellation, and mock-payment endpoints |
| `AuthController` | Presentation | REST controller | Exposes account registration, login, and authentication endpoints |
| `ChatController` | Presentation | REST controller | Accepts customer chat requests |
| `BookingService` | Business logic | Service | Creates and manages bookings and their tickets |
| `AuthService` | Business logic | Service | Coordinates account authentication and account flows |
| `EmailVerificationService` | Business logic | Service | Creates and validates email-verification tokens |
| `ChatService` | Business logic | Service | Retrieves knowledge and trip data, then calls the configured model |
| `TicketService` | Business logic | Service | Creates and manages ticket records |
| `SeatService` | Business logic | Service | Finds and manages seats for trips |
| `BookingRepository` | Data access | Spring Data repository | Reads and writes booking records |
| `TripInfoRepository` | Data access | Spring Data repository | Reads trips used by booking and trip search |
| `TicketRepository` | Data access | Spring Data repository | Reads and writes tickets |
| `UserRepository` | Data access | Spring Data repository | Reads and writes user accounts |
| `EmailVerificationTokenRepository` | Data access | Spring Data repository | Reads and writes email-verification tokens |
| `SecurityConfig` | Infrastructure | Spring Security configuration | Configures stateless JWT authentication, CORS, and endpoint authorization |
| `JwtService` | Infrastructure | Service | Creates and validates application access tokens |
| `EmailService` | Infrastructure | Service | Sends verification and password-change messages |
