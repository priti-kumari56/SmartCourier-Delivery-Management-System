# ParcelX Project: Full Stack Microservices Explanation

Welcome to the team! As a senior Java Full Stack Developer, I'll walk you through the entire **ParcelX** architecture. This project is a modern, distributed courier delivery management system built with **Spring Boot Microservices**, **Spring Cloud**, and **Angular**.

---

## PART 1: Backend Microservices Architecture

The backend is built using the **Database-per-Service** pattern, ensuring high scalability and loose coupling.

### 1.1 Eureka Server (Service Discovery)
*   **What is it?** Eureka is the "phonebook" of our system. In a dynamic microservices environment, IP addresses and ports change. Eureka allows services to find each other without hardcoding URLs.
*   **Location:** `eureka-server/`
*   **Key File:** `EurekaServerApplication.java`
    *   **Annotation:** `@EnableEurekaServer` — This turns a standard Spring Boot app into a Discovery Server.
*   **Key Config:** `application.yml`
    *   Runs on port **8761**.
    *   `register-with-eureka: false` & `fetch-registry: false`: Since this *is* the server, it doesn't need to register with itself or fetch its own registry.
*   **Dashboard:** Open `http://localhost:8761` to see all registered instances (UP/DOWN status).
*   **Criticality:** If Eureka is down, the API Gateway cannot route requests and Feign Clients cannot communicate.

### 1.2 Config Server (Centralized Configuration)
*   **What is it?** Manages configurations for all microservices in one place. Instead of editing 10 `application.yml` files, we edit files in a central repository.
*   **Location:** `config-server/`
*   **Key File:** `ConfigServerApplication.java`
    *   **Annotation:** `@EnableConfigServer`
*   **Storage:** Configs are stored in the `config-repo/` folder (local filesystem using the `native` profile).
*   **Key Property:** `spring.cloud.config.server.native.search-locations` points to our local repo.
*   **Mechanism:** At startup, every service (Auth, Delivery, etc.) connects to port **8888** to fetch its database credentials, JWT secrets, and port assignments.

### 1.3 API Gateway (Spring Cloud Gateway)
*   **What is it?** The single entry point for the entire system. It handles routing, security filtering, and CORS.
*   **Location:** `api-gateway/`
*   **Key Config:** `config-repo/api-gateway.yml`
    *   **Routes:** Maps paths like `/auth/**` to `lb://AUTH-SERVICE`.
    *   **Load Balancing:** The `lb://` prefix tells the gateway to use Eureka to find an available instance of the service.
    *   **JWT Filter:** Intercepts incoming requests, validates the `Authorization` header, and prevents unauthorized traffic from hitting downstream services.
*   **Port:** Runs on **8080**. All frontend calls go here.

### 1.4 Auth Service (User Authentication)
*   **What is it?** Handles registration, login, and identity management.
*   **Package:** `com.example.demo`
*   **Key Files:**
    *   `AuthController.java`: Endpoints for `POST /auth/register` and `POST /auth/login`.
    *   `User.java`: Entity with fields `id`, `fullName`, `email`, `password`, `role` (ADMIN/CUSTOMER), `phone`.
    *   `JwtUtil.java`: Generates JWTs using a secret key. Claims include `sub` (email), `role`, and `id`.
    *   `SecurityConfig.java`: Configures `BCryptPasswordEncoder` and permits access to `/auth/**` while securing other internal management endpoints.
*   **Database:** Connects to `auth_db`. Uses JPA for CRUD.

### 1.5 Main Delivery Service (Core Business Logic)
*   **What is it?** The heart of the system. Manages the lifecycle of a shipment.
*   **Key Files:**
    *   `DeliveryController.java`: Endpoints to create deliveries, fetch by customer ID, and update status.
    *   `Delivery.java`: The main entity. Fields include `trackingNumber`, `senderAddress`, `receiverAddress`, `status` (Enum), `packageDetails`, and `totalWeight`.
    *   `DeliveryStatus.java`: Enum containing `DRAFT`, `BOOKED`, `PICKED_UP`, `IN_TRANSIT`, `DELIVERED`, etc.
    *   `Address.java` & `Package.java`: `@Embeddable` classes used to organize delivery data within the same table.
*   **Tracking:** Automatically generates a tracking number (e.g., `SC + timestamp`) upon creation.
*   **Integration:** Communicates with `Tracking Service` to log status changes.

### 1.6 Admin Service
*   **What is it?** Provides an administrative overlay for monitoring and resolving issues.
*   **Key Files:**
    *   `AdminController.java`: Endpoints for `GET /admin/dashboard`, `GET /admin/reports`, and exception management.
    *   `AdminDelivery.java`: An entity that stores admin-specific metadata (e.g., `exceptionReason`, `isFlagged`).
    *   `DeliveryClient.java`: A **Feign Client** used to fetch live data from the `delivery-service`.
    *   **Feign Logic:** `@FeignClient(name="delivery-service")` allows the Admin service to call `/delivery/{id}` as if it were a local method.
*   **Dashboard:** Aggregates data from multiple services to provide a "single pane of glass" view for admins.

---

## PART 2: How Microservices Talk to Each Other

### Request Flow Examples

1.  **Authentication:**
    `Angular` → `Gateway (8080)` → `Auth Service (8081)` → `JWT Returned` → `Angular stores in LocalStorage`.
2.  **Creating a Delivery:**
    `Angular (with JWT)` → `Gateway` → `[JWT Filter Validates]` → `Delivery Service (8082)` → `Returns Tracking Number`.
3.  **Admin Sync (Feign):**
    `Angular` → `Gateway` → `Admin Service (8083)` → `[Feign Client]` → `Delivery Service (8082)` → `Data aggregated and returned`.

*   **Service Discovery:** Services never use hardcoded IPs (e.g., `localhost:8081`). They use the service name registered in Eureka.
*   **JWT Propagation:** The JWT token is passed in the `Authorization: Bearer <token>` header through every hop.

---

## PART 3: Database Design

*   **Pattern:** Database per Service.
*   **Auth DB:** `users` table (Email is unique, Password is BCrypt hashed).
*   **Delivery DB:** 
    *   `deliveries` table (Main shipment data).
    *   `tracking_events` table (Historical log of status changes).
*   **Admin DB:** `admin_deliveries` (Syncs core data from Delivery Service and adds admin-only fields).
*   **Sync Strategy:** When an admin "Syncs" data, the Admin Service calls the Delivery Service via Feign and populates its local table for faster reporting and exception tracking.

---

## PART 4: Frontend — Angular Application

Modern Angular application using **Standalone Components** and **Tailwind CSS**.

### Project Structure
*   `src/app/core/`: Services (`AuthService`, `DeliveryService`), Guards (`AuthGuard`, `AdminGuard`), and `AuthInterceptor`.
*   `src/app/features/`: Feature modules.
    *   `auth/`: Login and Signup pages.
    *   `admin/`: Admin Dashboard, User Management, Service Bridge (Feign Tools).
    *   `customer/`: My Deliveries, Create Shipment, Tracking.
*   `src/app/shared/`: Reusable components like Navbar, Footer, and Stat Cards.

### Key Mechanisms
*   **Auth Interceptor:** Automatically clones every HTTP request and appends the JWT token from `localStorage`.
*   **Role-Based Routing:** The `AdminGuard` checks the `role` claim inside the JWT before allowing access to `/dashboard/admin`.
*   **State Management:** Uses Angular's `Signals` and `Observables` for reactive UI updates.

---

## PART 5: Security Flow — End to End

1.  **Signup:** User provides details. Auth Service hashes the password using `BCrypt` and saves to `auth_db`.
2.  **Login:** User provides credentials. Auth Service validates, generates a JWT signed with a secret key.
3.  **Storage:** Angular receives the JWT and stores it in `localStorage`.
4.  **Request:** User clicks "View My Deliveries". Angular's Interceptor adds the token.
5.  **Gateway:** Gateway's `JwtFilter` parses the token. If invalid/expired, it returns `401 Unauthorized`.
6.  **Service:** If valid, Gateway forwards to Delivery Service. The service extracts the `customerId` from the token to ensure the user only sees their own data (Ownership Verification).

---

## PART 6: How to Run the Project

### Startup Order (Sequential)
1.  **Config Server** (Port 8888): Must be up so other services can get their settings.
2.  **Eureka Server** (Port 8761): Must be up so services can register.
3.  **Microservices** (Auth, Delivery, Admin): Can be started in any order now.
4.  **API Gateway** (Port 8080): Start last to ensure routes are available.
5.  **Angular Frontend**: Run `ng serve`.

| Service | Port | Database |
|---------|------|----------|
| Config Server | 8888 | N/A |
| Eureka Server | 8761 | N/A |
| API Gateway | 8080 | N/A |
| Auth Service | 8081 | `auth_db` |
| Delivery Service | 8082 | `delivery_db` |
| Admin Service | 8083 | `admin_db` |
| Angular App | 4200 | N/A |

---

## PART 7: Important Annotations & Concepts

*   `@SpringBootApplication`: The entry point that enables Auto-Configuration and Component Scanning.
*   `@EnableDiscoveryClient`: Tells the app to register with Eureka.
*   `@FeignClient`: Declarative REST client that simplifies service-to-service calls.
*   `@RestController`: Marks a class as a web controller where every method returns a domain object instead of a view.
*   `@Entity`: Marks a class as a JPA entity (mapped to a DB table).
*   `@Embedded`: Used for "Composition" (e.g., including `Address` fields inside the `Delivery` table).
*   `JpaRepository`: A Spring Data interface that provides standard CRUD methods without writing SQL.

---

## Architecture Diagram (ASCII)

```text
       +-----------------------+
       |   Angular Frontend    |
       |     (Port 4200)       |
       +-----------+-----------+
                   |
           [ HTTP / JWT ]
                   v
       +-----------------------+      +-----------------------+
       |     API GATEWAY       |----->|     CONFIG SERVER     |
       |     (Port 8080)       |      |     (Port 8888)       |
       +-----------+-----------+      +-----------------------+
                   |
         [ Load Balanced Routing ]
                   |
       +-----------+-----------+      +-----------------------+
       |     EUREKA SERVER     |<-----|   MICROSERVICES       |
       |     (Port 8761)       |      | (Auth, Delivery, Admin)|
       +-----------+-----------+      +-----------+-----------+
                   |                              |
                   |               +--------------+--------------+
                   |               |              |              |
                   v               v              v              v
            +-----------+   +-----------+  +-----------+  +-----------+
            |  Auth DB  |   |Delivery DB|  | Admin DB  |  |  Logs...  |
            +-----------+   +-----------+  +-----------+  +-----------+
```

## Top 5 Troubleshooting Tips

1.  **401 Unauthorized at Gateway:** Check if the `JWT_SECRET` in Config Server matches the one used by Auth Service.
2.  **Service Not Found (503):** Check the Eureka dashboard. The service might have failed to register or is still in "STARTING" mode.
3.  **CORS Errors:** Ensure the API Gateway has a `CorsWebFilter` or `@CrossOrigin` configured for `localhost:4200`.
4.  **Database Connection Failed:** Verify that MySQL/PostgreSQL is running and the database names (`auth_db`, etc.) were created.
5.  **Feign Client Timeouts:** If a service is slow, Feign might time out. Check if the target service is overloaded or if there's a circular dependency.

## Adding a New Microservice

To add a new service (e.g., `Payment Service`):
1.  Create a new Spring Boot project with `Eureka Discovery Client` and `Config Client`.
2.  Add a `.yml` file in `config-repo/` for the service.
3.  Define a new route in `api-gateway.yml` (e.g., `/payment/**` -> `lb://PAYMENT-SERVICE`).
4.  Update the Angular `environment.ts` or add a new Angular service to call the new route.
5.  Register the service in Eureka and you're good to go!






━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: POST /auth/signup ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/auth.service.ts Method: signup(userData) Auth header: No (Public endpoint) URL: http://localhost:8080/auth/signup ✅ Params: body { fullName, email, phone, password, role } ✅

CALLED FROM: File: src/app/pages/signup/signup.component.ts Function: onSubmit() Trigger: Create Account button click

TEMPLATE: File: src/app/pages/signup/signup.component.ts (Inline Template) Element: <form [formGroup]="signupForm" (ngSubmit)="onSubmit()">

DATA FLOW: IN: { fullName, email, phone, password, role: 'CUSTOMER' } OUT: Created User object or success response Stored in: Not stored; redirects to /login on success Displayed: Success toast: 'Account created successfully!'

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays backend error message or generic failure message.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: POST /auth/login ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/auth.service.ts Method: login(credentials) Auth header: No (Public endpoint) URL: http://localhost:8080/auth/login ✅ Params: body { email, password } ✅

CALLED FROM: File: src/app/pages/login/login.component.ts Function: onSubmit() Trigger: Sign in button click

TEMPLATE: File: src/app/pages/login/login.component.ts (Inline Template) Element: <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">

DATA FLOW: IN: { email, password } OUT: { token, role, user, fullName, id, etc. } Stored in: localStorage as 'token', 'role', 'user' Displayed: Success toast; redirects to home page ('/')

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays backend error message or 'Invalid email or password'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /auth/users ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: getUsers() Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/auth/users ✅ Params: None ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: loadUsers() Trigger: Users section navigation click

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="setActiveSection('users')">

DATA FLOW: IN: None OUT: Array of user objects Stored in: allUsers signal Displayed: User Management table rows (*ngFor="let u of allUsers()")

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: NO (Silent failure, loader stops) What happens: Sets isLoading(false)

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /auth/users/{id} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: getUserById(id) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/auth/users/{id} ✅ Params: path param {id} ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: findUserById() Trigger: Search button in User Management section

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="findUserById()">Search

DATA FLOW: IN: userSearchIdInput (number) OUT: User object Stored in: selectedUser signal Displayed: Quick View Result card (selectedUser())

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast + UI state) What happens: Displays 'User not found' toast and sets userSearchError(true).

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: DELETE /auth/users/{id} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: deleteUser(id) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/auth/users/{id} ✅ Params: path param {id} ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: deleteUser(id) Trigger: Delete button in User Management table

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="deleteUser(u.id)">Delete

DATA FLOW: IN: User ID (number) OUT: Success message (text) Stored in: Not stored; triggers list refresh Displayed: Success toast: 'User deleted successfully'

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Delete failed' with error details.

ISSUES FOUND: ❌ Issue: Component bypasses AdminService.deleteUser and calls HttpClient directly. 🔧 Fix needed: Use AdminService.deleteUser(id) instead of manual http.delete call, but ensure AdminService handles text response.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /delivery ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/delivery.service.ts Method: getAllDeliveries() Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/delivery ✅ Params: None ✅

CALLED FROM: File: NOT FOUND Function: N/A Trigger: N/A

TEMPLATE: File: N/A Element: N/A

DATA FLOW: IN: N/A OUT: Array of DeliveryResponse Stored in: N/A Displayed: N/A

ERROR HANDLING: Has catch: N/A

ISSUES FOUND: ❌ Issue: Endpoint exists in service but is never used in the UI. Admin uses /admin/deliveries instead.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: POST /delivery ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/delivery.service.ts Method: createDelivery(data) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/delivery ✅ Params: body { serviceType, senderAddress, receiverAddress, packageDetails, customerId } ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: createDelivery() Trigger: Submit button in "Book Shipment" form

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: <form [formGroup]="deliveryForm" (ngSubmit)="createDelivery()">

DATA FLOW: IN: Form data + logged-in user ID OUT: Created DeliveryResponse object Stored in: Not stored; redirects to 'my-deliveries' section Displayed: Success toast and Notification item.

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays backend error message.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /delivery/{id} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/delivery.service.ts Method: getDeliveryById(id) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/delivery/{id} ✅ Params: path param {id} ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: getDeliveryById() Trigger: Search button in management tools

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: <button (click)="getDeliveryById()">Search

DATA FLOW: IN: searchIdInput (number) OUT: DeliveryResponse object Stored in: detailDelivery signal Displayed: Search result card (*ngIf="detailDelivery()")

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Delivery not found' or ownership error.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: DELETE /delivery/{id} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/delivery.service.ts Method: deleteDelivery(id) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/delivery/{id} ✅ Params: path param {id} ✅

CALLED FROM: File: NOT FOUND Function: N/A Trigger: N/A

TEMPLATE: File: N/A Element: N/A

DATA FLOW: IN: N/A OUT: Success message (text) Stored in: N/A Displayed: N/A

ERROR HANDLING: Has catch: N/A

ISSUES FOUND: ❌ Issue: Method exists but is not implemented in the Customer Dashboard.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: PUT /delivery/{id}/status ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/delivery.service.ts Method: updateStatus(id, status) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/delivery/{id}/status ✅ Params: query param ?status={status} ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: updateStatus() Trigger: Update button in Status management form

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: <form [formGroup]="statusUpdateForm" (ngSubmit)="updateStatus()">

DATA FLOW: IN: Delivery ID and selected Status string OUT: Updated DeliveryResponse Stored in: Not stored; triggers list refresh (loadDeliveries()) Displayed: Success toast and Notification item.

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Failed to update status'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: PUT /delivery/{id}/schedule ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/delivery.service.ts Method: schedulePickup(id, scheduledPickup) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/delivery/{id}/schedule ✅ Params: query param ?scheduledPickup={date} ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: schedulePickup() Trigger: Schedule button in form

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: <form [formGroup]="scheduleForm" (ngSubmit)="schedulePickup()">

DATA FLOW: IN: Delivery ID and ISO Date string OUT: Updated DeliveryResponse Stored in: Not stored; triggers list refresh Displayed: Success toast.

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Failed to schedule pickup'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /delivery/track/{trackingNumber} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/delivery.service.ts Method: trackByNumber(trackingNumber) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/delivery/track/{trackingNumber} ✅ Params: path param {trackingNumber} ✅

CALLED FROM: File: src/app/pages/track/track.component.ts Function: handleTrack() Trigger: Enter key or Track Now button click

TEMPLATE: File: src/app/pages/track/track.component.ts (Inline Template) Element: <button (click)="handleTrack()">Track Now

DATA FLOW: IN: trackingId (string) OUT: DeliveryResponse with trackingEvents Stored in: trackingResult signal Displayed: Timeline and Shipment info card

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (UI message) What happens: Displays 'Tracking failed' or 'Tracking number not found'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /delivery/customer/{customerId} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/delivery.service.ts Method: getByCustomer(customerId) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/delivery/customer/{customerId} ✅ Params: path param {customerId} ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: loadDeliveries() Trigger: ngOnInit / Component Load

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: Table rows (*ngFor="let d of deliveries()")

DATA FLOW: IN: AuthService.getCurrentCustomerId() OUT: Array of DeliveryResponse Stored in: deliveries signal Displayed: "My Deliveries" table

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Failed to load deliveries'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: POST /tracking/event ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/tracking.service.ts Method: addEvent(data) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/tracking/event ✅ Params: body { trackingNumber, deliveryId, status, location, description } ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: submitEvent() Trigger: Add Event button in form

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: <form [formGroup]="eventForm" (ngSubmit)="submitEvent()">

DATA FLOW: IN: Form data OUT: Created TrackingEvent object Stored in: Not stored; resets form Displayed: Success toast: 'Tracking event added'

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Failed to add event'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: POST /tracking/proof ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/tracking.service.ts Method: submitProof(data) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/tracking/proof ✅ Params: body { trackingNumber, deliveryId, receiverName, signature } ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: submitProof() Trigger: Submit button in Proof form

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: <form [formGroup]="proofForm" (ngSubmit)="submitProof()">

DATA FLOW: IN: Form data OUT: DeliveryProof object Stored in: deliveryProof signal Displayed: Success toast + update proof display

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Failed to submit proof'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: POST /tracking/documents/upload ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/tracking.service.ts Method: uploadDocument(trackingNumber, deliveryId, file) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/tracking/documents/upload ✅ Params: query ?trackingNumber={...}&deliveryId={...} + multipart file ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: uploadDocument() Trigger: Upload button click

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: <button (click)="uploadDocument()">Upload Document

DATA FLOW: IN: trackingNumber, deliveryId, File object OUT: Document metadata object Stored in: Not stored directly; triggers loadDocuments() Displayed: Success toast: 'Document uploaded successfully'

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Upload failed'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /tracking/{trackingNumber} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/tracking.service.ts Method: getTracking(trackingNumber) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/tracking/{trackingNumber} ✅ Params: path param {trackingNumber} ✅

CALLED FROM: File: src/app/pages/track/track.component.ts Function: handleTrack() Trigger: Search search event

TEMPLATE: File: src/app/pages/track/track.component.ts Element: Input enter or button click

DATA FLOW: IN: trackingNumber (string) OUT: Array of TrackingEvent objects Stored in: trackingResult signal (merged with delivery data) Displayed: Tracking History timeline

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: NO (Fallback to delivery-only history) What happens: Continues to show delivery data even if events fetch fails.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /tracking/proof/{trackingNumber} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/tracking.service.ts Method: getProof(trackingNumber) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/tracking/proof/{trackingNumber} ✅ Params: path param {trackingNumber} ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: getProof() Trigger: "Fetch Proof" button click

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: <button (click)="getProof()">Fetch Proof

DATA FLOW: IN: trackingNumber (string) OUT: DeliveryProof object Stored in: deliveryProof signal Displayed: Proof details card (Receiver Name, etc.)

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (UI message) What happens: Displays 'No proof found for this tracking number'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /tracking/documents/{trackingNumber} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/tracking.service.ts Method: getDocuments(trackingNumber) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/tracking/documents/{trackingNumber} ✅ Params: path param {trackingNumber} ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: loadDocuments() Trigger: Input blur or Search button

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: <input (blur)="loadDocuments()">

DATA FLOW: IN: trackingNumber (string) OUT: Array of Document metadata Stored in: uploadedDocuments signal Displayed: Documents list table

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (UI message) What happens: Displays 'Could not fetch documents'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /tracking/documents/download/{id} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/tracking.service.ts Method: downloadDocument(id, filename) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/tracking/documents/download/{id} ✅ Params: path param {id} ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: downloadDoc(id, filename) Trigger: Download icon/button click in documents list

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: <button (click)="downloadDoc(doc.id, doc.fileName)">

DATA FLOW: IN: Document ID (number) OUT: File Blob Stored in: Browser window object URL (temporary) Displayed: Triggers browser file download

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Download Failed'.

ISSUES FOUND: ❌ Issue: Component bypasses TrackingService.downloadDocument and implements its own HttpClient logic. 🔧 Fix needed: Refactor to use the service method to keep code DRY.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /tracking/delivery/{deliveryId} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/tracking.service.ts Method: getDeliveryTracking(deliveryId) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/tracking/delivery/{deliveryId} ✅ Params: path param {deliveryId} ✅

CALLED FROM: File: src/app/pages/customer-dashboard/customer-dashboard.component.ts Function: trackByDeliveryId() Trigger: Search button in Tracking by ID section

TEMPLATE: File: src/app/pages/customer-dashboard/customer-dashboard.component.html Element: <button (click)="trackByDeliveryId()">Track

DATA FLOW: IN: deliveryIdForTracking (number) OUT: Array of TrackingEvent objects Stored in: trackingEvents signal Displayed: Timeline results

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'No tracking history found for this ID'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /admin/dashboard ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: getDashboard() Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/dashboard ✅ Params: None ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: loadStats() Trigger: ngOnInit / Overview section click

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="setActiveSection('overview')">

DATA FLOW: IN: None OUT: DashboardResponse (KPIs) Stored in: stats signal Displayed: Stat cards (Total, Delivered, Revenue, etc.)

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Failed to load dashboard data'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /admin/deliveries ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: getAllDeliveries() Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/deliveries ✅ Params: None ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: loadAdminDeliveries() Trigger: Admin Records section click

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="setActiveSection('admin-records')">

DATA FLOW: IN: None OUT: Array of AdminDelivery objects Stored in: adminDeliveries signal Displayed: Records Registry table

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Failed to load delivery records'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: POST /admin/deliveries ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: createDelivery(data) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/deliveries ✅ Params: body { trackingNumber, customerId, status, charges, etc. } ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: createAdminDelivery() Trigger: "Create Delivery Record" button click

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <form [formGroup]="adminDeliveryForm" (ngSubmit)="createAdminDelivery()">

DATA FLOW: IN: Form data OUT: AdminDelivery object Stored in: Not stored; triggers list refresh Displayed: Success toast: 'Delivery Created Successfully'

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays backend error message.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /admin/deliveries/{id} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: getDeliveryById(id) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/deliveries/{id} ✅ Params: path param {id} ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: getAdminDelivery() Trigger: Search button in Admin Records

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="getAdminDelivery()">Search

DATA FLOW: IN: adminSearchIdInput (number) OUT: AdminDelivery object Stored in: adminDetailDelivery signal Displayed: Quick Search Result card

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast + UI state) What happens: Displays 'Admin record not found' and sets adminSearchError(true).

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: DELETE /admin/deliveries/{id} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: deleteDelivery(id) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/deliveries/{id} ✅ Params: path param {id} ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: deleteDelivery(id) Trigger: Delete icon button click in table

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="deleteDelivery(d.id)">

DATA FLOW: IN: Delivery ID (number) OUT: Success message (text) Stored in: Not stored; triggers list refresh Displayed: Success toast: 'Delivery deleted successfully'

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Delete failed' with error details.

ISSUES FOUND: ❌ Issue: Component bypasses AdminService.deleteDelivery and calls HttpClient directly with manual headers. 🔧 Fix needed: Use AdminService.deleteDelivery(id) but update the service method to handle 'text' responseType.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: PUT /admin/deliveries/{id}/status ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: updateStatus(id, status) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/deliveries/{id}/status ✅ Params: query param ?status={status} ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: updateDeliveryStatus() / quickStatusUpdate() Trigger: Modal form submit or Dropdown change in table

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <select (change)="quickStatusUpdate(d, $any($event.target).value)">

DATA FLOW: IN: ID and Status string OUT: Updated AdminDelivery object Stored in: Not stored; triggers list refresh Displayed: Success toast: 'Status Updated to ...'

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Update failed' or backend message.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: PUT /admin/deliveries/{id}/flag ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: flagDelivery(id, reason) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/deliveries/{id}/flag ✅ Params: query param ?reason={reason} ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: flagException() Trigger: Submit button in Flag Exception modal

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <form [formGroup]="flagForm" (ngSubmit)="flagException()">

DATA FLOW: IN: ID and Reason string OUT: Updated AdminDelivery object Stored in: Not stored; triggers list refresh Displayed: Success toast: 'Delivery Flagged Successfully'

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Flag failed'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: PUT /admin/deliveries/{id}/resolve ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: resolveDelivery(id, resolvedNote, newStatus) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/deliveries/{id}/resolve ✅ Params: body { resolvedNote, newStatus } ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: resolveException() Trigger: Submit button in Resolve Exception modal

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <form [formGroup]="resolveForm" (ngSubmit)="resolveException()">

DATA FLOW: IN: ID, Resolve Note, and Target Status OUT: Updated AdminDelivery object Stored in: Not stored; triggers list refresh Displayed: Success toast: 'Exception Resolved Successfully'

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Resolution failed'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /admin/deliveries/status/{status} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: getByStatus(status) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/deliveries/status/{status} ✅ Params: path param {status} ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: setStatusFilter(status) / setExceptionTab(status) Trigger: Status tab/pill click

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="setStatusFilter(s)">

DATA FLOW: IN: status string (e.g., 'DELAYED') OUT: Array of AdminDelivery objects Stored in: adminDeliveries or exceptionDeliveries signal Displayed: Filtered table results

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Failed to load delivery records'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /admin/reports ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: getReports() Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/reports ✅ Params: None ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: loadReports() Trigger: Reports section click or Regenerate button

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="loadReports()">Regenerate

DATA FLOW: IN: None OUT: ReportResponse (Aggregated data) Stored in: reports signal Displayed: Analytics charts and tables (Status/Service/City distribution)

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast) What happens: Displays 'Failed to load system reports'.

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /admin/feign/deliveries ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: feignDeliveries() Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/feign/deliveries ✅ Params: None ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: loadFeignDeliveries() Trigger: Service Bridge section click

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="setActiveSection('feign-tools')">

DATA FLOW: IN: None OUT: Array of DeliveryResponse Stored in: feignDeliveries signal Displayed: Full System Synchronization table

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: NO (Silent failure, loader stops) What happens: Sets isLoading(false)

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /admin/feign/deliveries/{id} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: feignDeliveryById(id) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/feign/deliveries/{id} ✅ Params: path param {id} ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: getFeignDelivery() Trigger: Fetch button in Service Bridge

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="getFeignDelivery()">Fetch

DATA FLOW: IN: searchIdInput (number) OUT: DeliveryResponse object Stored in: detailDelivery signal Displayed: External Identity card

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast + UI state) What happens: Displays 'External delivery record not found' and sets feignSearchError(true).

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ENDPOINT: GET /admin/feign/tracking/{trackingNumber} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SERVICE FILE: File: src/app/core/services/admin.service.ts Method: feignTrack(trackingNumber) Auth header: YES (Bearer token) ✅ URL: http://localhost:8080/admin/feign/tracking/{trackingNumber} ✅ Params: path param {trackingNumber} ✅

CALLED FROM: File: src/app/pages/admin-dashboard/admin-dashboard.component.ts Function: getFeignTracking() Trigger: Track button in Service Bridge

TEMPLATE: File: src/app/pages/admin-dashboard/admin-dashboard.component.html Element: <button (click)="getFeignTracking()">Track

DATA FLOW: IN: feignTrackingNo (string) OUT: Array of TrackingEventResponse objects Stored in: feignTracking signal Displayed: Tracking Timeline Result list

ERROR HANDLING: Has catch: YES (subscribe error block) Error shown to user: YES (toast + UI state) What happens: Displays 'No tracking history found' and sets feignSearchError(true).

ISSUES FOUND: ✅ Working correctly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

FINAL SUMMARY SECTION
WORKING ENDPOINTS ✅
Auth: Signup, Login, Get Users, Get User by ID.
Delivery: Create, Get by ID, Update Status, Schedule, Track, Get by Customer.
Tracking: Add Event, Submit Proof, Upload Document, Get History, Get Proof, Get Documents, Download, Get by Delivery ID.
Admin: Dashboard KPIs, Get All, Create, Get by ID, Update Status, Flag, Resolve, Get by Status, Reports, Feign Sync (All, By ID, Tracking).
BROKEN ENDPOINTS ❌
DELETE /auth/users/{id}: Component bypasses service to handle text response. Service method needs responseType: 'text'.
DELETE /admin/deliveries/{id}: Component bypasses service to handle text response. Service method needs responseType: 'text'.
GET /tracking/documents/download/{id}: Component bypasses service and implements its own download logic.
MISSING IMPLEMENTATIONS 🔴
GET /delivery: Service method getAllDeliveries() is not called by any component.
DELETE /delivery/{id}: Service method deleteDelivery() is not called by any component (Customer Dashboard lacks delete feature).
TOP PRIORITY FIXES 🔧
AdminService.deleteDelivery/deleteUser: Update to use responseType: 'text' so components can use the service instead of manual HttpClient calls.
Refactor Document Download: Use TrackingService.downloadDocument in CustomerDashboardComponent to maintain architectural consistency.
Admin Records Search: Standardize ID search across all sections to handle non-numeric inputs gracefully.
Error Handling: Add visual feedback (toasts) for loadUsers() and loadFeignDeliveries() failures.
Data Cleanup: Remove unused getAllDeliveries() from DeliveryService or implement it in a "Global Registry" view.