export interface FieldDef {
  name: string;
  type: "text" | "number" | "date" | "select" | "email" | "phone";
  options?: string[];
}

export interface Department {
  name: string;
  icon: string;
  fields: FieldDef[];
}

export interface InstitutionTemplate {
  label: string;
  icon: string;
  departments: Department[];
}

export const institutionTemplates: Record<string, InstitutionTemplate> = {
  school: {
    label: "School",
    icon: "🏫",
    departments: [
      {
        name: "School Admission Status",
        icon: "📋",
        fields: [
          { name: "Admission Number", type: "text" },
          { name: "Student's Name", type: "text" },
          { name: "Date of Birth", type: "date" },
          { name: "KJSEA Exam Results", type: "text" },
          { name: "Assessment Number", type: "text" },
          { name: "Gender", type: "select", options: ["Male", "Female", "Other"] },
        ],
      },
      {
        name: "Teachers Status",
        icon: "👨‍🏫",
        fields: [
          { name: "TSC Number", type: "text" },
          { name: "Name", type: "text" },
          { name: "Subjects", type: "text" },
          { name: "Phone Number", type: "phone" },
          { name: "Marital Status", type: "select", options: ["Single", "Married", "Divorced", "Widowed"] },
        ],
      },
      {
        name: "Finance Department",
        icon: "💰",
        fields: [
          { name: "Admission Number", type: "text" },
          { name: "Name", type: "text" },
          { name: "Term", type: "select", options: ["1", "2", "3"] },
          { name: "Fees Required Per Term", type: "number" },
          { name: "Fee Paid", type: "number" },
          { name: "Fee Balance", type: "number" },
        ],
      },
      {
        name: "Stocks / Inventory Department",
        icon: "📦",
        fields: [
          { name: "Inventory Number", type: "text" },
          { name: "Item Supplied", type: "text" },
          { name: "Supplier's Name", type: "text" },
          { name: "Date of Supply", type: "date" },
        ],
      },
    ],
  },
  company: {
    label: "Company",
    icon: "🏢",
    departments: [
      {
        name: "Employee Records",
        icon: "👤",
        fields: [
          { name: "Employee ID", type: "text" },
          { name: "Full Name", type: "text" },
          { name: "Department", type: "text" },
          { name: "Position", type: "text" },
          { name: "Date of Hire", type: "date" },
          { name: "Phone Number", type: "phone" },
          { name: "Email", type: "email" },
        ],
      },
      {
        name: "Payroll Department",
        icon: "💵",
        fields: [
          { name: "Employee ID", type: "text" },
          { name: "Full Name", type: "text" },
          { name: "Basic Salary", type: "number" },
          { name: "Allowances", type: "number" },
          { name: "Deductions", type: "number" },
          { name: "Net Pay", type: "number" },
          { name: "Pay Period", type: "select", options: ["Monthly", "Bi-Weekly", "Weekly"] },
        ],
      },
      {
        name: "Inventory & Assets",
        icon: "📦",
        fields: [
          { name: "Asset ID", type: "text" },
          { name: "Asset Name", type: "text" },
          { name: "Category", type: "text" },
          { name: "Purchase Date", type: "date" },
          { name: "Value", type: "number" },
          { name: "Assigned To", type: "text" },
        ],
      },
      {
        name: "Client Management",
        icon: "🤝",
        fields: [
          { name: "Client ID", type: "text" },
          { name: "Company Name", type: "text" },
          { name: "Contact Person", type: "text" },
          { name: "Email", type: "email" },
          { name: "Phone", type: "phone" },
          { name: "Contract Value", type: "number" },
        ],
      },
    ],
  },
  ngo: {
    label: "NGO",
    icon: "🌍",
    departments: [
      {
        name: "Beneficiary Records",
        icon: "🤲",
        fields: [
          { name: "Beneficiary ID", type: "text" },
          { name: "Full Name", type: "text" },
          { name: "Age", type: "number" },
          { name: "Gender", type: "select", options: ["Male", "Female", "Other"] },
          { name: "Location", type: "text" },
          { name: "Program Enrolled", type: "text" },
        ],
      },
      {
        name: "Donor Management",
        icon: "💝",
        fields: [
          { name: "Donor ID", type: "text" },
          { name: "Donor Name", type: "text" },
          { name: "Donation Amount", type: "number" },
          { name: "Date of Donation", type: "date" },
          { name: "Purpose", type: "text" },
          { name: "Contact Email", type: "email" },
        ],
      },
      {
        name: "Project Tracking",
        icon: "📊",
        fields: [
          { name: "Project ID", type: "text" },
          { name: "Project Name", type: "text" },
          { name: "Start Date", type: "date" },
          { name: "End Date", type: "date" },
          { name: "Budget", type: "number" },
          { name: "Status", type: "select", options: ["Planning", "Active", "Completed", "Suspended"] },
        ],
      },
      {
        name: "Volunteer Records",
        icon: "🙋",
        fields: [
          { name: "Volunteer ID", type: "text" },
          { name: "Full Name", type: "text" },
          { name: "Phone", type: "phone" },
          { name: "Email", type: "email" },
          { name: "Skills", type: "text" },
          { name: "Availability", type: "select", options: ["Full-Time", "Part-Time", "Weekends Only"] },
        ],
      },
    ],
  },
  hospital: {
    label: "Hospital",
    icon: "🏥",
    departments: [
      {
        name: "Patient Records",
        icon: "🏥",
        fields: [
          { name: "Patient ID", type: "text" },
          { name: "Full Name", type: "text" },
          { name: "Date of Birth", type: "date" },
          { name: "Gender", type: "select", options: ["Male", "Female", "Other"] },
          { name: "Blood Type", type: "select", options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
          { name: "Contact Phone", type: "phone" },
        ],
      },
      {
        name: "Staff Records",
        icon: "👨‍⚕️",
        fields: [
          { name: "Staff ID", type: "text" },
          { name: "Full Name", type: "text" },
          { name: "Role", type: "select", options: ["Doctor", "Nurse", "Technician", "Admin", "Other"] },
          { name: "Specialization", type: "text" },
          { name: "Phone", type: "phone" },
          { name: "License Number", type: "text" },
        ],
      },
      {
        name: "Pharmacy & Inventory",
        icon: "💊",
        fields: [
          { name: "Item Code", type: "text" },
          { name: "Medicine Name", type: "text" },
          { name: "Category", type: "text" },
          { name: "Quantity In Stock", type: "number" },
          { name: "Expiry Date", type: "date" },
          { name: "Supplier", type: "text" },
        ],
      },
      {
        name: "Billing Department",
        icon: "🧾",
        fields: [
          { name: "Invoice Number", type: "text" },
          { name: "Patient ID", type: "text" },
          { name: "Service Rendered", type: "text" },
          { name: "Amount Charged", type: "number" },
          { name: "Amount Paid", type: "number" },
          { name: "Balance", type: "number" },
        ],
      },
    ],
  },
  religious: {
    label: "Religious Center",
    icon: "⛪",
    departments: [
      {
        name: "Membership Records",
        icon: "📖",
        fields: [
          { name: "Member ID", type: "text" },
          { name: "Full Name", type: "text" },
          { name: "Date of Birth", type: "date" },
          { name: "Phone", type: "phone" },
          { name: "Join Date", type: "date" },
          { name: "Group/Ministry", type: "text" },
        ],
      },
      {
        name: "Finance & Tithes",
        icon: "💰",
        fields: [
          { name: "Transaction ID", type: "text" },
          { name: "Member Name", type: "text" },
          { name: "Type", type: "select", options: ["Tithe", "Offering", "Donation", "Fundraiser"] },
          { name: "Amount", type: "number" },
          { name: "Date", type: "date" },
          { name: "Notes", type: "text" },
        ],
      },
      {
        name: "Events & Programs",
        icon: "📅",
        fields: [
          { name: "Event ID", type: "text" },
          { name: "Event Name", type: "text" },
          { name: "Date", type: "date" },
          { name: "Expected Attendance", type: "number" },
          { name: "Budget", type: "number" },
          { name: "Status", type: "select", options: ["Planned", "Ongoing", "Completed", "Cancelled"] },
        ],
      },
      {
        name: "Asset Management",
        icon: "🏛️",
        fields: [
          { name: "Asset ID", type: "text" },
          { name: "Asset Name", type: "text" },
          { name: "Category", type: "select", options: ["Property", "Vehicle", "Equipment", "Furniture"] },
          { name: "Acquisition Date", type: "date" },
          { name: "Value", type: "number" },
          { name: "Condition", type: "select", options: ["New", "Good", "Fair", "Poor"] },
        ],
      },
    ],
  },
};

export const institutionTypes = Object.entries(institutionTemplates).map(([key, val]) => ({
  key,
  label: val.label,
  icon: val.icon,
}));
