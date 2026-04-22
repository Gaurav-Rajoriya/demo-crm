"use client";

import { createUser } from "@/services/authService";

export default function CreateUserPage() {
  const handleCreateAdmin = () => {
    createUser("Admin", "admin@crm.com", "123456", "admin");
  };

  const handleCreateSales = () => {
    createUser("Rahul Sales", "sales@crm.com", "123456", "sales");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Create Users</h1>

      <button onClick={handleCreateAdmin}>
        Create Admin
      </button>

      <br /><br />

      <button onClick={handleCreateSales}>
        Create Sales User
      </button>
    </div>
  );
}