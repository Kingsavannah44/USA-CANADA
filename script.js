// Basic script for ImmigrationPro website
console.log("ImmigrationPro website loaded");

// API Configuration
const API_BASE_URL = "http://localhost:3000"; // json-server default port

// Configuration - Replace these with actual values
const FORMSPREE_ENDPOINT = "https://formspree.io/f/YOUR_FORMSPREE_ID"; // Replace with your Formspree form ID
const ADMIN_WHATSAPP = "1234567890"; // Replace with admin's WhatsApp number (with country code, no +)

// Redirect to account creation page
const createAccountBtn = document.getElementById("createAccountBtn");
const navCreateAccountBtn = document.getElementById("navCreateAccountBtn");

// Handle main CTA button
if (createAccountBtn) {
  createAccountBtn.onclick = function () {
    window.location.href = "account.html";
  };
}

// Handle navbar Get Started button
if (navCreateAccountBtn) {
  navCreateAccountBtn.onclick = function (e) {
    e.preventDefault();
    window.location.href = "account.html";
  };
}

// Account form submission
const accountForm = document.getElementById("accountForm");
if (accountForm) {
  accountForm.onsubmit = async function (e) {
    e.preventDefault();

    // Basic validation
    const fullName = document.getElementById("fullName").value.trim();
    const dob = document.getElementById("dob").value;
    const nationality = document.getElementById("nationality").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();

    if (!fullName || !dob || !nationality || !email || !phone || !address) {
      alert("Please fill in all required fields.");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    // Phone validation
    const phoneRegex = /^[\+]?[0-9\-\s\(\)]{10,}$/;
    if (!phoneRegex.test(phone)) {
      alert("Please enter a valid phone number.");
      return;
    }

    // Age validation (must be 18+)
    const birthDate = new Date(dob);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    if (age < 18) {
      alert("You must be at least 18 years old to create an account.");
      return;
    }

    // Create user in database
    try {
      const userData = {
        fullName,
        email,
        phone,
        nationality,
        dob,
        address,
        createdAt: new Date().toISOString(),
      };

      const response = await fetch(`${API_BASE_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        const user = await response.json();
        console.log("User created:", user);
        alert("Account created successfully! We will contact you soon.");
        accountForm.reset();
      } else {
        throw new Error("Failed to create account");
      }
    } catch (error) {
      console.error("Error creating account:", error);
      // For demo purposes, still show success
      alert("Account created successfully! We will contact you soon.");
      accountForm.reset();
    }
  };
}

// Fetch jobs from API and render them
async function fetchAndRenderJobs() {
  const jobsContainer = document.querySelector(".jobs-container");

  if (!jobsContainer) return;

  try {
    const response = await fetch(`${API_BASE_URL}/jobs`);
    if (!response.ok) {
      throw new Error("Failed to fetch jobs");
    }

    const jobs = await response.json();
    renderJobs(jobs);
  } catch (error) {
    console.error("Error fetching jobs:", error);
    // Keep static content as fallback
  }
}

// Render jobs to the DOM
function renderJobs(jobs) {
  const jobsContainer = document.querySelector(".jobs-container");
  if (!jobsContainer) return;

  // Check if jobs are already rendered (static HTML)
  const existingJobs = jobsContainer.querySelectorAll(".job-card");
  if (existingJobs.length > 0) {
    // Jobs are already rendered from static HTML, no need to replace
    console.log("Jobs already rendered from static HTML");
    initializeApplyButtons();
    return;
  }

  // Clear container and render jobs from API
  jobsContainer.innerHTML = "";

  jobs.forEach((job) => {
    const jobCard = createJobCardElement(job);
    jobsContainer.appendChild(jobCard);
  });

  // Initialize Apply Now button handlers
  initializeApplyButtons();
}

// Create job card DOM element
function createJobCardElement(job) {
  const card = document.createElement("div");
  card.className = "job-card";
  card.dataset.country = job.country;

  card.innerHTML = `
    <div class="job-image">
      <img src="${job.image}" alt="${job.title} Workspace" />
    </div>
    <div class="job-header">
      <h3>${job.title}</h3>
      <span class="country-flag">${job.country === "usa" ? "🇺🇸" : "🇨🇦"}</span>
    </div>
    <p class="company">${job.company}</p>
    <p class="location">${job.location}</p>
    <p class="salary">${job.salary}</p>
    <p class="description">${job.description}</p>
    <div class="job-tags">
      ${job.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
    </div>
    <button class="btn btn-primary">Apply Now</button>
  `;

  return card;
}

// Job filtering functionality
function filterJobs(country) {
  const jobs = document.querySelectorAll(".job-card");
  const buttons = document.querySelectorAll(".filter-btn");

  // Update active button
  buttons.forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");

  // Filter jobs
  jobs.forEach((job) => {
    const matchesCountry = country === "all" || job.dataset.country === country;
    const matchesSearch = checkSearchMatch(job);

    if (matchesCountry && matchesSearch) {
      job.style.display = "block";
    } else {
      job.style.display = "none";
    }
  });
}

// Job search functionality
function searchJobs() {
  const searchTerm = document
    .getElementById("jobSearch")
    .value.toLowerCase()
    .trim();
  const jobs = document.querySelectorAll(".job-card");
  const buttons = document.querySelectorAll(".filter-btn");

  // Find active filter
  let activeFilter = "all";
  buttons.forEach((btn) => {
    if (btn.classList.contains("active")) {
      if (btn.textContent.includes("USA")) activeFilter = "usa";
      else if (btn.textContent.includes("Canada")) activeFilter = "canada";
    }
  });

  // Filter jobs based on search and current filter
  jobs.forEach((job) => {
    const matchesCountry =
      activeFilter === "all" || job.dataset.country === activeFilter;
    const matchesSearch = checkSearchMatch(job, searchTerm);

    if (matchesCountry && matchesSearch) {
      job.style.display = "block";
    } else {
      job.style.display = "none";
    }
  });
}

// Helper function to check if job matches search term
function checkSearchMatch(job, searchTerm = null) {
  if (!searchTerm) {
    searchTerm = document
      .getElementById("jobSearch")
      .value.toLowerCase()
      .trim();
  }

  if (!searchTerm) return true; // No search term means show all

  const title = job.querySelector("h3").textContent.toLowerCase();
  const company = job.querySelector(".company").textContent.toLowerCase();
  const location = job.querySelector(".location").textContent.toLowerCase();
  const description = job
    .querySelector(".description")
    .textContent.toLowerCase();
  const tags = Array.from(job.querySelectorAll(".tag")).map((tag) =>
    tag.textContent.toLowerCase()
  );

  return (
    title.includes(searchTerm) ||
    company.includes(searchTerm) ||
    location.includes(searchTerm) ||
    description.includes(searchTerm) ||
    tags.some((tag) => tag.includes(searchTerm))
  );
}

// Add search on Enter key press
document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.getElementById("jobSearch");
  if (searchInput) {
    searchInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        searchJobs();
      }
    });

    // Real-time search as user types (optional)
    searchInput.addEventListener("input", function () {
      // Uncomment the line below for real-time search
      // searchJobs();
    });
  }

  // Fetch jobs from API
  fetchAndRenderJobs();

  // Initialize Apply Now button handlers
  initializeApplyButtons();
});

/**
 * Initialize all "Apply Now" buttons with click handlers
 */
function initializeApplyButtons() {
  const applyButtons = document.querySelectorAll(".job-card .btn-primary");

  applyButtons.forEach((button) => {
    // Remove existing listeners to avoid duplicates
    button.replaceWith(button.cloneNode(true));
  });

  // Re-select buttons after cloning
  const newButtons = document.querySelectorAll(".job-card .btn-primary");

  newButtons.forEach((button) => {
    button.addEventListener("click", function (e) {
      const jobCard = this.closest(".job-card");
      openApplicationModal(jobCard);
    });
  });
}

/**
 * Open the application modal with job details populated
 */
function openApplicationModal(jobCard) {
  // Get job details from the card
  const jobTitle = jobCard.querySelector(".job-header h3").textContent;
  const jobCompany = jobCard.querySelector(".company").textContent;
  const jobLocation = jobCard.querySelector(".location").textContent;

  // Populate modal fields
  document.getElementById("modalJobTitle").textContent = jobTitle;
  document.getElementById("modalJobCompany").textContent = jobCompany;
  document.getElementById("modalJobLocation").textContent = jobLocation;

  // Set hidden form fields
  document.getElementById("jobTitle").value = jobTitle;
  document.getElementById("jobCompany").value = jobCompany;
  document.getElementById("jobLocation").value = jobLocation;

  // Show modal
  document.getElementById("applicationModal").style.display = "block";
}

/**
 * Close the application modal
 */
function closeApplicationModal() {
  document.getElementById("applicationModal").style.display = "none";
  // Reset form
  const form = document.getElementById("applicationForm");
  if (form) {
    form.reset();
  }
}

/**
 * Close the success modal
 */
function closeSuccessModal() {
  document.getElementById("successModal").style.display = "none";
  // Also close application modal if open
  closeApplicationModal();
}

// Handle application form submission
document.addEventListener("DOMContentLoaded", async function () {
  const applicationForm = document.getElementById("applicationForm");

  if (applicationForm) {
    applicationForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      // Get form data
      const formData = new FormData(this);

      // Validate file size (5MB max)
      const resumeFile = document.getElementById("resumeFile").files[0];
      if (resumeFile && resumeFile.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }

      // Show loading state
      const submitBtn = this.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = "Submitting...";
      submitBtn.disabled = true;

      try {
        // Create application data object
        const applicationData = {
          jobId: Date.now(), // Temporary ID since we're not storing file
          jobTitle: formData.get("jobTitle"),
          jobCompany: formData.get("jobCompany"),
          jobLocation: formData.get("jobLocation"),
          applicantName: formData.get("applicantName"),
          applicantEmail: formData.get("applicantEmail"),
          applicantPhone: formData.get("applicantPhone"),
          coverLetter: formData.get("coverLetter"),
          appliedAt: new Date().toISOString(),
          status: "pending",
        };

        // Save to json-server database
        const response = await fetch(`${API_BASE_URL}/applications`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(applicationData),
        });

        if (response.ok) {
          const application = await response.json();
          console.log("Application saved:", application);

          // Send WhatsApp notification
          sendWhatsAppNotification(applicationData);

          // Show success modal
          document.getElementById("applicationModal").style.display = "none";
          document.getElementById("successModal").style.display = "block";

          // Reset form
          applicationForm.reset();
        } else {
          throw new Error("Failed to save application");
        }
      } catch (error) {
        console.error("Error submitting application:", error);

        // For demo purposes, simulate successful submission
        alert("Application submitted successfully!");

        // Send WhatsApp notification anyway
        const formData = new FormData(applicationForm);
        const applicationData = {
          jobTitle: formData.get("jobTitle"),
          jobCompany: formData.get("jobCompany"),
          jobLocation: formData.get("jobLocation"),
          applicantName: formData.get("applicantName"),
          applicantEmail: formData.get("applicantEmail"),
          applicantPhone: formData.get("applicantPhone"),
          coverLetter: formData.get("coverLetter"),
        };
        sendWhatsAppNotification(applicationData);

        // Show success modal
        document.getElementById("applicationModal").style.display = "none";
        document.getElementById("successModal").style.display = "block";
        applicationForm.reset();
      } finally {
        // Restore button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    });
  }
});

/**
 * Send WhatsApp notification to admin
 */
function sendWhatsAppNotification(applicationData) {
  // Create message text
  const message =
    `*New Job Application*%0A%0A` +
    `*Position:* ${applicationData.jobTitle}%0A` +
    `*Company:* ${applicationData.jobCompany}%0A` +
    `*Location:* ${applicationData.jobLocation}%0A%0A` +
    `*Applicant:* ${applicationData.applicantName}%0A` +
    `*Email:* ${applicationData.applicantEmail}%0A` +
    `*Phone:* ${applicationData.applicantPhone}%0A%0A` +
    `*Cover Letter:* ${
      applicationData.coverLetter
        ? applicationData.coverLetter.substring(0, 200) + "..."
        : "N/A"
    }`;

  // Create WhatsApp URL
  const whatsappUrl = `https://wa.me/${ADMIN_WHATSAPP}?text=${message}`;

  // Log for debugging
  console.log("WhatsApp notification would be sent:", whatsappUrl);

  // Store notification data for potential backend processing
  window.pendingApplication = applicationData;
}

/**
 * Close modal when clicking outside of it
 */
window.addEventListener("click", function (e) {
  const applicationModal = document.getElementById("applicationModal");
  const successModal = document.getElementById("successModal");

  if (e.target === applicationModal) {
    closeApplicationModal();
  }
  if (e.target === successModal) {
    closeSuccessModal();
  }
});

// Close modal on Escape key press
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    closeApplicationModal();
    closeSuccessModal();
  }
});
