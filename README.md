# 🏥 HMC Frontend (Health Medical Connect)

HMC Frontend is the client-side application for the **Health Medical Connect** hospital management and patient triage system. Built with **Angular 22 (Standalone Components)**, **Tailwind CSS v4**, and **Spartan UI** for a clean, accessible, and high-performance user experience.

---

## 🚀 Tech Stack & Prerequisites

Before you begin, ensure you have the following installed on your machine:

- **Node.js:** `v24.18.0` (or compatible LTS version)
- **npm:** `v11.16.0` (or later)
- **Angular CLI:** `v22.1.4`
- **Framework:** Angular `v22.1.2` (Standalone Architecture)
- **Styling:** Tailwind CSS v4
- **UI Components:** Spartan UI (`@spartan-ng`)
- **Icons:** Lucide Icons (`lucide-angular`)
- **Forms:** Angular Reactive Forms

---

## 🛠️ Getting Started & Installation

To run this project locally, follow these steps:

### 1. Clone the repository

```bash
git clone [https://github.com/your-username/hmc-frontend.git](https://github.com/your-username/hmc-frontend.git)
cd hmc-frontend

```

### 2. Install dependencies

```bash
npm install --legacy-peer-deps

```

### 3. Configure Environment Variables (Backend Connection)

By default, the application connects to the local Spring Boot backend. Ensure you configure your environment files based on where your backend is running.

Navigate to `src/environments/` and update `environment.development.ts` (and production config if needed):

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api', // Change this if your backend runs on a different port or server
};
```

### 4. Run the development server

```bash
npm start

```

Open your browser and navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

---

## 🏛️ Project Architecture & Folder Structure

We follow a clean, scalable, and modular folder structure designed for enterprise-grade Angular applications using Standalone Components:

```text
src/
├── app/
│   ├── core/               # 🔒 Core features (Singletons, Auth Services, Guards, Interceptors)
│   │   ├── auth/           # Authentication logic & tokens
│   │   └── interceptors/   # Global HTTP interceptors
│   │
│   ├── data/               # 🌍 Data contracts (TypeScript Models & Enums)
│   │   ├── models/         # Interfaces (User, Patient, Triage, etc.)
│   │   └── enums/          # Application enums and roles
│   │
│   ├── layouts/            # 🏗️ Application layout structures
│   │   ├── auth-layout/    # Layout for Login / Register / Forgot Password
│   │   └── main-layout/    # Dashboard layout (Sidenav, Header, Content)
│   │
│   ├── pages/              # 📄 Routed view components
│   │   ├── auth/           # Login, Register, Forgot Password components
│   │   └── landing/        # Home Landing Page component
│   │
│   ├── shared/             # 🛠️ Shared UI components, directives, and pipes
│   │   ├── components/     # Reusable widgets (Spinners, Modals, Tables)
│   │   ├── directives/     # Custom directives (e.g., Role-based access)
│   │   └── pipes/          # Custom formatting pipes
│   │
│   ├── app.config.ts       # Global application configuration (Providers, HttpClient)
│   └── app.routes.ts       # Centralized routing definitions
│
├── assets/                 # 🖼️ Static assets (Images, Global Icons, Fonts)
├── libs/                   # 🧩 Spartan UI headless primitives & UI library
└── styles.css              # 🎨 Global Tailwind CSS v4 setup & theme variables

```

---

## 🧩 Spartan UI Integration & Usage Guide

In this project, we use **Spartan UI** primitives to build accessible, headless-styled components powered by Tailwind CSS.

### 1. Buttons (`hlmBtn`)

```typescript
import { Component } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [HlmButtonImports],
  template: `<button hlmBtn variant="default" class="w-full">Click Me</button>`
})

```

### 2. Inputs & Labels (`hlmInput` & `hlmLabel`)

```typescript
import { Component } from '@angular/core';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';

@Component({
  selector: 'app-example-form',
  standalone: true,
  imports: [HlmInputImports, HlmLabelImports],
  template: `
    <div class="space-y-2">
      <label hlmLabel for="email">Email Address</label>
      <input hlmInput id="email" type="email" placeholder="john@example.com" class="w-full" />
    </div>
  `
})

```

---

## 👥 Git Workflow & Conventional Commits

We follow a strict **GitHub Flow** with feature branches and pull requests. Each task or feature is developed in its own isolated branch and merged into the **`staging`** branch first.

### Step-by-Step Task Development Workflow:

1. **Create a feature branch from `staging`:**

```bash
git checkout staging
git pull origin staging
git checkout -b feature/your-feature-name

```

2. **Commit your changes logically (Atomic Commits) using Conventional Commits:**

```bash
git add src/app/pages/auth/login/
git commit -m "feat(auth): implement login page UI with show/hide password"

```

3. **Push your branch to GitHub:**

```bash
git push -u origin feature/your-feature-name

```

4. **Open a Pull Request (PR):**

- Go to GitHub and open a Pull Request targeting the **`staging`** branch.
- Review changes, test integration, and merge once approved.

### Commit Message Format

```text
<type>(<scope>): <short description>

```

### Allowed Types:

- `feat`: A new feature (e.g., `feat(auth): add login page UI`)
- `fix`: A bug fix (e.g., `fix(auth): resolve password toggle issue`)
- `chore`: Maintenance, config changes, or dependencies (e.g., `chore: setup tailwind and spartan ui`)
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `style`: Changes that do not affect the meaning of the code (formatting, white-space, etc.)

---

© 2026 Health Medical Connect - University Hospital. All rights reserved.
