
// ==========================================
// HAPAG & HEART - ADMIN DASHBOARD
// ==========================================

// ELEMENTS
const loginForm = document.getElementById("loginForm");
const loginPage = document.getElementById("loginPage");
const adminPanel = document.getElementById("adminPanel");

const bookingTable = document.getElementById("bookingTable");
const emptyMessage = document.getElementById("emptyMessage");
const searchBooking = document.getElementById("searchBooking");

const detailsModal = document.getElementById("detailsModal");
const bookingDetails = document.getElementById("bookingDetails");

// SHARED STORAGE KEY
// MUST BE THE SAME KEY USED BY YOUR CUSTOMER WEBSITE.
const STORAGE_KEY = "hapagBookings";

// ADMIN ACCOUNT
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "hapag123";


// ==========================================
// GET CUSTOMER BOOKINGS
// ==========================================

function getBookings() {
    try {
        const data = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(data) ? data : [];

    } catch (error) {
        console.error("Unable to load bookings:", error);
        return [];
    }
}


// ==========================================
// SAVE BOOKINGS
// ==========================================

function saveBookings(bookings) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(bookings)
        );

        return true;

    } catch (error) {
        console.error("Unable to save bookings:", error);
        alert("Unable to save changes. Please try again.");
        return false;
    }
}


// ==========================================
// ADMIN LOGIN
// ==========================================

loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const loginMessage = document.getElementById("loginMessage");

    if (
        username === ADMIN_USERNAME &&
        password === ADMIN_PASSWORD
    ) {

        loginPage.hidden = true;
        adminPanel.hidden = false;

        loginMessage.textContent = "";

        loadBookings();

    } else {

        loginMessage.textContent =
            "Incorrect username or password. Please try again.";

    }

});


// ==========================================
// ADMIN LOGOUT
// ==========================================

document.getElementById("logoutBtn").addEventListener("click", function() {

    if (!confirm("Are you sure you want to logout?")) {
        return;
    }

    adminPanel.hidden = true;
    loginPage.hidden = false;

    loginForm.reset();

    document.getElementById("loginMessage").textContent = "";

    searchBooking.value = "";

    detailsModal.hidden = true;

});


// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function updateDashboard(bookings) {

    const total = bookings.length;

    const pending = bookings.filter(booking =>
        !booking.status || booking.status === "Pending"
    ).length;

    const confirmed = bookings.filter(booking =>
        booking.status === "Confirmed"
    ).length;

    const cancelled = bookings.filter(booking =>
        booking.status === "Cancelled"
    ).length;


    document.getElementById("totalBookings").textContent = total;

    document.getElementById("pendingBookings").textContent = pending;

    document.getElementById("confirmedBookings").textContent = confirmed;

    document.getElementById("cancelledBookings").textContent = cancelled;

}


// ==========================================
// CREATE TABLE CELL
// ==========================================

function addCell(row, value) {

    const cell = document.createElement("td");

    cell.textContent =
        value !== undefined && value !== null && value !== ""
            ? value
            : "-";

    row.appendChild(cell);

    return cell;

}


// ==========================================
// VIEW BOOKING DETAILS
// ==========================================

function viewBooking(booking) {

    const details = [
        ["Reference Number", booking.reference],
        ["Customer Name", booking.name],
        ["Contact Number", booking.contact],
        ["Event Type", booking.event],
        ["Number of Guests", booking.guests],
        ["Event Date", booking.date],
        ["Preferred Time", booking.time],
        ["Event Venue / Address", booking.venue],
        ["Selected Package", booking.package],
        ["Special Requests", booking.requests || "None"],
        ["Booking Status", booking.status || "Pending"]
    ];

    bookingDetails.innerHTML = "";

    details.forEach(function(item, index) {

        const detailItem = document.createElement("div");

        detailItem.className = "detail-item";

        if (index === 7 || index === 9) {
            detailItem.classList.add("full");
        }

        const label = document.createElement("span");
        label.textContent = item[0];

        const value = document.createElement("strong");
        value.textContent = item[1] || "-";

        detailItem.appendChild(label);
        detailItem.appendChild(value);

        bookingDetails.appendChild(detailItem);

    });

    detailsModal.hidden = false;

}


// ==========================================
// CLOSE DETAILS MODAL
// ==========================================

document.getElementById("closeModal").addEventListener("click", function() {
    detailsModal.hidden = true;
});

document.getElementById("doneModal").addEventListener("click", function() {
    detailsModal.hidden = true;
});

detailsModal.addEventListener("click", function(event) {

    if (event.target === detailsModal) {
        detailsModal.hidden = true;
    }

});


// ==========================================
// DISPLAY CUSTOMER BOOKINGS
// ==========================================

function displayBookings() {

    const bookings = getBookings();

    // UPDATE STATISTICS
    updateDashboard(bookings);

    // SEARCH
    const search = searchBooking.value.trim().toLowerCase();

    const filteredBookings = bookings
        .map((booking, index) => ({
            booking,
            index
        }))
        .filter(item => {

            const booking = item.booking;

            const name = String(booking.name || "").toLowerCase();
            const event = String(booking.event || "").toLowerCase();
            const packageName = String(booking.package || "").toLowerCase();
            const reference = String(booking.reference || "").toLowerCase();

            return (
                name.includes(search) ||
                event.includes(search) ||
                packageName.includes(search) ||
                reference.includes(search)
            );

        });


    // CLEAR OLD TABLE
    bookingTable.innerHTML = "";

    // EMPTY MESSAGE
    emptyMessage.hidden = filteredBookings.length !== 0;


    // DISPLAY EVERY BOOKING
    filteredBookings.forEach(function(item) {

        const booking = item.booking;
        const index = item.index;

        const row = document.createElement("tr");


        // CUSTOMER INFORMATION
        const customerCell = addCell(row, booking.name);

        const reference = document.createElement("small");

        reference.textContent =
            booking.reference || "No reference number";

        customerCell.appendChild(reference);


        // EVENT INFORMATION
        addCell(row, booking.event);

        addCell(row, booking.date);

        addCell(row, booking.guests);

        addCell(row, booking.package);


        // ==================================
        // BOOKING STATUS
        // ==================================

        const statusCell = document.createElement("td");

        const statusSelect = document.createElement("select");

        const statuses = [
            "Pending",
            "Confirmed",
            "Cancelled"
        ];

        statuses.forEach(function(status) {

            const option = document.createElement("option");

            option.value = status;
            option.textContent = status;

            statusSelect.appendChild(option);

        });

        const currentStatus = statuses.includes(booking.status)
            ? booking.status
            : "Pending";

        statusSelect.value = currentStatus;


        statusSelect.addEventListener("change", function() {

            const updatedBookings = getBookings();

            if (!updatedBookings[index]) {
                return;
            }

            updatedBookings[index].status = statusSelect.value;

            if (saveBookings(updatedBookings)) {
                displayBookings();
            }

        });

        statusCell.appendChild(statusSelect);

        row.appendChild(statusCell);


        // ==================================
        // ACTION BUTTONS
        // ==================================

        const actionCell = document.createElement("td");


        // VIEW BUTTON
        const viewButton = document.createElement("button");

        viewButton.textContent = "View";
        viewButton.className = "view-btn";

        viewButton.addEventListener("click", function() {

            viewBooking(booking);

        });


        // DELETE BUTTON
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            const confirmed = confirm(
                "Are you sure you want to delete this customer booking?"
            );

            if (!confirmed) {
                return;
            }

            const updatedBookings = getBookings();

            updatedBookings.splice(index, 1);

            if (saveBookings(updatedBookings)) {
                displayBookings();
            }

        });


        actionCell.appendChild(viewButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);


        // ADD ROW TO TABLE
        bookingTable.appendChild(row);

    });

}


// ==========================================
// LOAD BOOKINGS
// ==========================================

function loadBookings() {

    displayBookings();

}


// ==========================================
// SEARCH BOOKINGS
// ==========================================

searchBooking.addEventListener("input", function() {

    displayBookings();

});


// ==========================================
// REFRESH BOOKINGS
// ==========================================

document.getElementById("refreshBtn").addEventListener("click", function() {

    displayBookings();

});


// ==========================================
// AUTOMATIC CUSTOMER WEBSITE CONNECTION
// ==========================================

// Detect booking changes from another browser tab
window.addEventListener("storage", function(event) {

    if (
        event.key === STORAGE_KEY &&
        !adminPanel.hidden
    ) {

        displayBookings();

    }

});


// ==========================================
// SIDEBAR ACTIVE NAVIGATION
// ==========================================

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(function(link) {

    if (link.getAttribute("href").startsWith("#")) {

        link.addEventListener("click", function() {

            navLinks.forEach(function(nav) {
                nav.classList.remove("active");
            });

            link.classList.add("active");

        });

    }

});


// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

document.addEventListener("DOMContentLoaded", function() {

    // Admin dashboard will remain on the login screen
    // until the correct credentials are entered.

    detailsModal.hidden = true;

});
