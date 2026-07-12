import { DashboardController } from "./controllers/DashboardController.js";
import { ItemController } from "./controllers/ItemController.js";
import { LoanController } from "./controllers/LoanController.js";
import { ReportController } from "./controllers/ReportController.js";
import { MemberController } from "./controllers/MemberController.js";

// Helper function to load HTML templates
async function loadPage(pageUrl: string, containerId: string) {
  const container = document.getElementById(containerId);
  if (!container) return;

  try {
    const response = await fetch(pageUrl);
    const html = await response.text();
    container.innerHTML = html;
  } catch (err) {
    console.error("Failed to load page:", err);
    container.innerHTML = "<p>Gagal memuat halaman.</p>";
  }
}

// ==================== INITIALIZE APP ====================
async function initApp() {
  const mainContentId = "main-content";
  
  // Load initial page (Dashboard)
  await loadPage("./pages/dashboard.html", mainContentId);
  new DashboardController();

  // Navigation Logic
  const navLinks = document.querySelectorAll("[data-page]");
  navLinks.forEach(link => {
    link.addEventListener("click", async (e) => {
      e.preventDefault();
      const page = (e.currentTarget as HTMLElement).dataset.page;
      
      // Update active state
      navLinks.forEach(l => l.classList.remove("active"));
      (e.currentTarget as HTMLElement).classList.add("active");

      // Load specific page
      if (page === "dashboard") {
        await loadPage("./pages/dashboard.html", mainContentId);
        new DashboardController();
      } else if (page === "items") {
        await loadPage("./pages/items.html", mainContentId);
        new ItemController();
      } else if (page === "loans") {
        await loadPage("./pages/loans.html", mainContentId);
        new LoanController();
      } else if (page === "reports") {
        await loadPage("./pages/reports.html", mainContentId);
        new ReportController();
      } else if (page === "members") {
        await loadPage("./pages/members.html", mainContentId);
        new MemberController();
      } else {
        document.getElementById(mainContentId)!.innerHTML = `<h2>Halaman ${page} belum diimplementasikan.</h2>`;
      }
    });
  });
}

// Run app
document.addEventListener("DOMContentLoaded", initApp);
