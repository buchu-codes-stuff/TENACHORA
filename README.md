🏥 TENACHORA – Patient Healthcare Management System

TENACHORA is a web-based patient healthcare management system designed to help patients manage their medical information, prescriptions, medication schedules, and appointments in one convenient place.

The platform integrates Fayda ID-based patient identification with a centralized dashboard, making it easier for patients to access and keep track of their healthcare information.

✨ Features
🔐 Patient Authentication
Patient login using Fayda ID (FIN/FAN).
Password-based authentication.
Patient-specific dashboard.
Forgot password support.
📊 Patient Dashboard
Personalized patient welcome screen.
Overview of active prescriptions.
Medication reminder overview.
Upcoming appointment information.
Fayda verification status display.
💊 Prescription Management
View prescribed medications.
Access prescription descriptions.
View scheduled medication times.
Display prescription information in organized cards.
⏰ Medication Reminder System
Automatic prescription time checking.
Browser-based medication notifications.
Audio reminders when it is time to take medication.
Helps patients stay consistent with their medication schedules.
📅 Appointment Management
Access appointment information.
View scheduled appointments.
Keep track of upcoming healthcare visits.
🪪 Fayda Integration
Uses Fayda identification information (FIN/FAN) for patient identification.
Provides a patient-focused interface for accessing healthcare records.
📱 Responsive Interface
Mobile-friendly navigation.
Collapsible sidebar.
Dedicated mobile navigation bar.
Clean and accessible dashboard layout.
🛠️ Technologies Used
Technology	Purpose
HTML5	Application structure
CSS3	Custom styling
JavaScript	Application functionality
Bootstrap 5	Responsive UI components
Tailwind CSS	Utility-based styling
Bootstrap Icons	Interface icons
Supabase	Backend and database services
Google Fonts (Inter)	Typography
📁 Project Structure
text
TENACHORA/
│
├── assets/
│   ├── icons/
│   └── logo/
│
├── bootstrap/
│   ├── css/
│   └── js/
│
├── design_docs/
│
├── index.html
├── script.js
├── style.css
├── LICENSE
└── README.md

🚀 Getting Started

Follow these steps to run TENACHORA locally.

1. Clone the Repository
bash
git clone https://github.com/buchu-codes-stuff/TENACHORA.git

2. Navigate to the Project Directory
bash
cd TENACHORA

3. Open the Project

Open the project folder using Visual Studio Code.

For the best development experience, install the Live Server extension.

4. Run the Application
Open index.html.
Right-click inside the editor.
Select Open with Live Server.
The application will open in your browser.

Note: The frontend connects to Supabase, so backend functionality requires the corresponding Supabase project and database configuration.

🗄️ Backend Configuration

TENACHORA uses Supabase for backend services and database operations.

The application communicates with Supabase through its JavaScript client and REST API.

The backend currently interacts with the following database tables:

fayda-identy-test – Patient identification and authentication information.
prescriptions – Patient prescription records and medication schedules.
appointments – Patient appointment information.

To run the application with your own backend:

Create a Supabase project.
Configure the required database tables and columns.
Configure the appropriate Supabase URL and publishable key in script.js.
Set up appropriate Row Level Security (RLS) policies to protect patient information.

Security Note: Never expose a Supabase service-role key in frontend JavaScript. Patient authentication and database access should be protected with appropriate server-side validation and database security policies.

🎯 Project Objectives

TENACHORA aims to:

Simplify access to patient healthcare information.
Improve medication adherence through reminders.
Help patients keep track of their prescriptions.
Make appointment information easier to access.
Integrate digital patient identification through Fayda.
Provide a simple and user-friendly healthcare management experience.
🔮 Future Improvements

Potential improvements include:

Doctor and healthcare professional dashboards.
Online appointment booking.
Prescription renewal requests.
Push notifications for medication reminders.
Enhanced patient authentication and security.
Medical history management.
Improved integration with healthcare institutions.
Multilingual support.
🤝 Contributing

Contributions are welcome!

If you would like to improve TENACHORA:

Fork this repository.
Create a new branch.
bash
git checkout -b feature/your-feature-name

Commit your changes.
bash
git commit -m "Add: your feature description"

Push your branch.
bash
git push origin feature/your-feature-name

Open a Pull Request.
📄 License

This project is licensed under the MIT License.

See the LICENSE file for more information.

👨‍💻 Author

Alen Biruk

GitHub: @buchu-codes-stuff

<p align="center">
<strong>TENACHORA – Making Healthcare Management Easier.</strong>
</p>
