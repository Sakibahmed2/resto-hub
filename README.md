# RestoHub — Restaurant Management & Ordering Platform

**RestoHub** is a full-stack, restaurant management and online ordering web application. It provides a modern, responsive public storefront for guests to browse menus, place orders, and book tables, alongside a dedicated admin dashboard powered by real-time **SignalR** alerts, full menu CRUD management, and interactive order/reservation workflows.

---

## Key Features

### Guest Experience

- **Responsive Storefront:** Clean, mobile-friendly public interface with a collapsible navigation bar and cart drawer.
- **Interactive Menu Browsing:** Filter dishes by category or search in real time.
- **Shopping Cart & Ordering:** Add/remove items, adjust quantities, and submit orders directly to the backend API.
- **Table Reservations:** Simple booking flow for guests to reserve dining tables.

### Admin Dashboard

- **Standalone Admin Shell:** Nested routing with a shared `AdminLayout` and collapsible `AdminSidebar`.
- **Overview Dashboard:** At-a-glance operational metrics and quick navigation.
- **Menu Management (Full CRUD):** Dedicated pages to list, create (`AdminMenuCreatePage`), edit (`AdminMenuEditPage`), and delete menu items with category filters, search, and shared pagination.
- **Orders & Reservations Management:** Searchable, paginated views with smooth **Framer Motion** modal dialogs (`DetailModal`) for inspecting details and updating statuses.
- **Real-Time Alerts:** Persistent **SignalR** notifications (`AdminAlertsPage`) for incoming orders and reservations.
- **Authentication & Authorization:** Protected admin routes secured with JWT authentication and Microsoft Identity.

### Backend & Database

- **Layered Architecture:** Clean separation between API (`RestoHub.API`), Business Logic (`RestoHub.BLL`), and Data Access (`RestoHub.DAL`).
- **Automated Seeding:** Idempotent `DbInitializer` that automatically applies EF Core migrations and seeds realistic sample data (10 rows per main table: `MenuItems`, `DiningTables`, `Reservations`, `Orders`, plus categories and order items).
- **Health Monitoring:** Built-in `/api/health` endpoint reporting service status, version, and UTC timestamp.

---

## Tech Stack

| Layer                    | Technologies                                                                                                            |
| :----------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| **Frontend**             | React, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router, Axios, Lucide React, `@microsoft/signalr`           |
| **Backend**              | .NET (ASP.NET Core Web API), Entity Framework Core, Microsoft Identity, JWT Authentication, SignalR                     |
| **Database**             | SQL Server                                                                                                              |
| **Hosting & Deployment** | **Vercel** (Frontend SPA + `/api` proxy rewrites), **MonsterASP.NET** (Backend IIS `win-x86` self-contained deployment) |

---

## Project Structure

```text
resto-hub/
├── RestoHub.API/              # ASP.NET Core Web API, controllers, SignalR hubs, Program.cs
├── RestoHub.BLL/              # Business logic & service layer
├── RestoHub.DAL/              # EF Core DbContext, migrations, entities, DbInitializer.cs
└── frontend/                  # React + TypeScript + Vite application
    ├── src/
    │   ├── components/        # Shared UI components (Navbar, AdminLayout, AdminSidebar, DetailModal)
    │   ├── context/           # AuthContext, CartContext, etc.
    │   ├── pages/             # Public pages & standalone admin pages
    │   │   ├── Menu.tsx
    │   │   ├── AdminLoginPage.tsx
    │   │   ├── AdminMenuPage.tsx
    │   │   ├── AdminMenuCreatePage.tsx
    │   │   ├── AdminMenuEditPage.tsx
    │   │   ├── AdminReservationsPage.tsx
    │   │   ├── AdminOrdersPage.tsx
    │   │   └── AdminAlertsPage.tsx
    │   └── App.tsx
    ├── vercel.json            # SPA routing & optional HTTP backend rewrite proxy
    └── package.json
```

---

## Getting Started (Local Development)

### Prerequisites

- **.NET SDK** (matching the solution target framework)
- **Node.js** (v18+ recommended) & **npm**
- **SQL Server** (LocalDB, SQL Server Express, or remote SQL Server instance)

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/resto-hub.git
cd resto-hub
```

### 2. Configure & Run the Backend

1. Open `RestoHub.API/appsettings.json` and update your SQL Server connection string and JWT settings:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=RestoHubDb;Trusted_Connection=True;TrustServerCertificate=True;"
     },
     "Jwt": {
       "Key": "YOUR_SECURE_SECRET_KEY_AT_LEAST_32_CHARS",
       "Issuer": "RestoHub",
       "Audience": "RestoHubClient"
     },
     "Cors": {
       "AllowedOrigins": ["http://localhost:5173"]
     }
   }
   ```
2. Run the API (migrations and seed data run automatically on startup):
   ```bash
   dotnet run --project RestoHub.API/RestoHub.API.csproj
   ```
3. Verify the API is healthy by opening:
   ```text
   http://localhost:<port>/api/health
   ```

### 3. Configure & Run the Frontend

1. Navigate to the frontend directory and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Create a `.env` file in `frontend/` pointing to your running backend:
   ```env
   VITE_API_URL=http://localhost:<port>
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open **`http://localhost:5173`** in your browser.

---
