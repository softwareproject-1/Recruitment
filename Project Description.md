

## German International University
Faculty of Informatics and Computer Science
## Dr.  Nada Sharaf
## Eng. Donia Ali
AL. Amany Hussein
## Eng. Rahma Ameen
TA. Menna Singergy
## Eng. Mohamed Ashraf
## Eng. Hassan Osama
TA. Omaima Abdulsalam
## Software Project I, Winter 2025
Project Description: HR System
## Executive Summary
A unified, modular HR platform that covers the full employee lifecycle and everyday HR operations in
one place. At its core is a shared employee and organizational model: every module (Employee Profile,
Organizational Structure, Recruitment , Onboarding ,Offboarding, Time Management, Leaves, Payroll
and Performance Management, reads from and updates the same source of truth so HR teams donât have
to reconcile multiple systems. The user interface is simple and consistent across modules (dashboards,
lists, detail pages, and action-driven modals) so HR staff and managers learn one pattern and can complete
tasks quickly and confidently.
Employee Profile, Organization Structure and Performance Sub-
system
## Employee Profile Module
Description:The Employee Profile Management Module serves as the central repository for all employee-
related information within the Human Resource Management System. It maintains accurate, secure, and
up-to-date employee master data, acting as the foundation upon which other HR subsystems — such as
Payroll, Performance, Time Management, and Organizational Structure — rely.
This module enables both employees and HR administrators to manage profile data efficiently while
enforcing strict data governance and access controls. Through the self-service interface, employees can view
their complete profiles, including personal details, employment information, departmental assignments,
and performance history. They can also update certain non-critical fields such as contact details or profile
pictures, with all updates logged and monitored for traceability. To better understand the module: the
FRs, their respective US, the dependencies of this module (inputs and outputs), and its Business Rules
are provided.
Requirements, Dependencies, and Business Rules
For the requirements of this subsystem, please check the Employee Profile sheet in this file:
HR System Requirements file.
## 1

## Employee Profile Module Flow Overview
This flow covers how employee profile data is viewed, updated, requested for change, and governed through
approvals. It moves left-to-right from employee self-service to manager insight and finally HR/System
Admin control.
## Phases
•Phase I: Self-Service Access & Updates (Steps 1–3):Employees securely view their profiles,
make immediate non-critical updates (e.g., phone, email, photo), and submit formal correction
requests for governed fields.
•Phase II : Manager Insight (Step 4):Department Managers see non-sensitive team summaries
based on reporting lines with privacy restrictions.
•Phase III : HR/Admin Processing & Master Data (Steps 5–6):HR reviews and approves
change requests through workflow, applies edits to master data, and system-syncs downstream
modules (Payroll, Time Management, Org Structure) as required.
## Organization Structure Module
Description:This module defines how the company is organized. It allows the System Administrator to
create departments and positions, update them when changes happen, and deactivate positions that are
no longer needed while keeping their history. Managers can request changes to reporting lines or positions,
and these requests go through an approval process to keep the structure accurate and logical. Role-based
views allow employees and managers to see the org chart appropriately. Changes automatically update
dependent modules (e.g., Payroll, Recruitment, Employee Profiles) to keep data consistent.
Requirements, Dependencies, and Business Rules
For the requirements of this subsystem, please check the Organization Structure sheet in
this file: HR System Requirements file.
## Organization Structure Flow
TheOrganizational Structure Management (OSM) Modulegoverns how departments, positions,
and hierarchical structures are created, updated, and maintained across the HR system. This ensures that
the organizational framework remains accurate and aligned with operational and administrative needs,
serving as a foundation for recruitment, payroll, and performance processes.
Phase 1: Structure DefinitionThe process begins when theSystem Administratordefines and
creates new organizational entities such as departments or positions. These additions accommodate new
roles within the company hierarchy. Each position is linked to a department and assigned its relevant
attributes including identification codes, reporting lines, and pay grades. Once created, the position
becomes available for recruitment and integration into downstream HR functions.
Phase 2: Structural MaintenanceWhen modifications are needed, theSystem Administrator
performs direct updates or maintenance of existing departments and positions. This may include rena-
ming, reassigning, or updating attributes such as reporting structures or pay grades. Structural changes
are applied immediately across the system to maintain data consistency between the organizational struc-
ture and dependent subsystems.
## 2

Phase 3: Deactivation and SynchronizationWhen a position or department becomes obsolete,
theSystem Administratordeactivates it from the active structure. Positions with historical employee
records are not deleted but are delimited—meaning they are closed as of a certain date—to preserve
organizational history. These updates ensure the system retains full historical accuracy while keeping the
active organizational chart current and synchronized across all modules.
## Performance Module
Description:This module is designed to manage the complete employee appraisal (evaluation) cycle in
a structured, transparent, and automated way. Its main aim is to help HR teams, Department managers,
and employees participate in fair and consistent performance evaluations that follow standardized rules
and processes.
Requirements, Dependencies, and Business Rules
For the requirements of this subsystem, please check the Performance sheet in this file: HR
System Requirements file.
## Performance Flow
ThePerformance Appraisal Management Modulemanages the complete lifecycle of employee
evaluations, ensuring a structured, fair, and transparent appraisal process. It integrates multiple stages
from template creation to final archivingâwhile supporting collaboration between HR, managers, and
employees.
Phase 1: Planning and SetupThe process begins when theHR Managerdefines standardized
appraisal templates. These templates establish the rating scales, evaluation criteria, and appraisal types
(such as annual or probationary), which are then assigned to specific departments or organizational
units. After the templates are finalized, theHR ManagerorHR Employeesets up the appraisal
cycle, defining its duration, start and end dates, and assigning the appropriate templates to relevant
managers. The organizational structure data determines reviewer hierarchies and reporting lines for each
employee.
Phase 2: Evaluation and ReviewDuring the active appraisal cycle, eachDepartment Manager
evaluates assigned employees using the approved templates. The manager provides performance ratings,
qualitative comments, and development recommendations. Attendance and punctuality information from
the Time Management module may also inform the assessment. Throughout this phase, theHR Manager
monitors progress through a centralized dashboard, ensuring timely completion of appraisals. Once all
evaluations are finalized, HR publishes the official results to employees.
Phase 3: Feedback and AcknowledgmentFollowing publication, theEmployeereviews their ap-
praisal results, including performance ratings, comments, and development notes. The system automati-
cally saves the complete appraisal record within the employee profile, maintaining a historical record of
performance outcomes for future reference and analytics.
Phase 4: Dispute and ResolutionAfter receiving results, employees are granted a defined period to
raise objections or appeal their evaluations. If a dispute is submitted, it is routed to theHR Manager
for review. The HR Manager may either uphold the original assessment or adjust the final rating based
on the justification provided. Once resolved, the decision is logged and the finalized rating updated in
the system.
## 3

Phase 5: Closure and ArchivingWhen all evaluations and disputes are complete, the system au-
tomatically archives the finalized appraisal data. Historical appraisal records become accessible for re-
ference, reporting, and performance trend analysis. This ensures long-term data integrity and supports
evidence-based HR decision-making across appraisal cycles.
## Time Management Subsystem
Description:This module automates scheduling, attendance tracking, and policy enforcement within
the HR Management System.
Requirements, Dependencies, and Business Rules
For the requirements of this subsystem, please check the Time Management sheet in this
file: HR System Requirements file.
## Time Management Flow
TheTime Management Moduleautomates the administration of employee scheduling, attendance
validation, and time-related exceptions. It ensures accurate time data capture, compliance with working
policies, and seamless integration with payroll and leave systems. The process unfolds across several
structured phases.
Phase 1: Shift Setup and SchedulingThe process begins when theHR ManagerorSystem
Administratordefines standardized shift configurations such as normal, split, overnight, and rotational
types. These templates establish the foundation for all scheduling and attendance operations. Once shift
types are configured, theHR or System Administratorassigns them to employees individually or in
bulkâby department or positionâto ensure accurate coverage of all working hours.
Subsequently, theHR Managerdefines custom scheduling rules, including flexible hours, rotational work
patterns, or compressed workweeks, allowing the organization to adapt to diverse work arrangements. The
system then monitors shift expiry and triggers automated notifications to HR staff to renew or reassign
shifts when required.
Phase 2: Attendance Recording and ValidationDuring daily operations, eachEmployeerecords
attendance through clock-in and clock-out actions validated against their assigned shift and rest-day sche-
dule. The system ensures that punches align with scheduled times and automatically generates attendance
logs.
In cases of missing or invalid punches, theLine Manager(Head of Department)performs manual
corrections to maintain data integrity. TheSystem Administratoralso configures rules for flexible
punch handling, defining whether multiple punches per day are allowed or whether only the first-in/last-
out pattern applies. Missed punch alerts are automatically sent to both employees and managers to
prompt timely corrections.
Phase 3: Policy and Rule EnforcementTheHR Managerconfigures policies for overtime, short
time, and weekend work, including approval requirements and calculation logic. Lateness rules are also
definedâspecifying thresholds, grace periods, and penalties that the system applies automatically.
Repeated lateness is monitored by theHR AdministratororManager, allowing disciplinary actions
or escalation when thresholds are exceeded. Employees may submit attendance correction requests when
discrepancies occur, which follow a structured approval workflow to ensure transparency and traceability.
Phase 4: Exception Handling and Workflow ApprovalsAll time-related exceptionsâsuch as cor-
rections, permissions, or overtime requestsâare reviewed by theLine ManagerorHR Administrator.
## 4

The workflow supports approvals, rejections, or automatic escalation if pending beyond defined deadlines.
This phase ensures that only validated and approved time data proceeds to payroll processing.
Additionally, theSystem AdministratororHR Admindefines holiday calendars and weekly rest
days, which are integrated with attendance logic to avoid false lateness or penalty triggers. TheHR
Managerlinks employee vacation packages to attendance schedules to reflect leave automatically and
maintain synchronized time-off records.
Phase 5: Integration, Reporting, and Payroll ClosureOnce attendance and exceptions are va-
lidated, theSystemorHR Administratorsynchronizes all relevant dataâattendance, overtime, and
penaltiesâwith the payroll and leave management systems. This daily integration ensures that payroll
runs use only accurate and approved data.
TheHR OfficerorPayroll Officergenerates detailed reports on overtime, exceptions, and penalties for
review, auditing, and compliance. Before payroll closure, the system automatically escalates any pending
time-related approvals to ensure that all records are finalized. This guarantees accurate and complete
payroll processing, closing the time management cycle for the period.
## Recruitment Subsystem
## Recruitment Subsystem Description
TheRecruitment, Onboarding, Offboarding Subsystemmanages the entire employee lifecycle,
from attracting and hiring talent, through integrating new employees, to facilitating structured and
compliant separations. It ensures that hiring, onboarding, and exit processes are efficient, auditable, and
integrated across HR, IT, and payroll systems. The subsystem automates key HR activities, enhances
candidate and employee experiences, and maintains compliance with organizational and legal standards.
By connecting recruitment pipelines to onboarding workflows and offboarding checklists, it guarantees
data consistency, seamless transitions, and controlled access management throughout the employment
journey. This module is functionally divided into three core processes, which are tightly integrated with
the Employee Profile, Organizational Structure and Payroll.
## Requirements
For the requirements of this subsystem, please check the Recruitment sheet in this file:HR
System Requirements file.
## Workflow Description
The workflow represents the logical progression of activities through three interconnected phases:
Phase 1: Recruitment (REC)This phase begins with job design and posting, progresses through
candidate application, tracking, evaluation, and communication, and concludes with job offer generation
and acceptance. Successful offer acceptance automatically triggerspre-boarding tasksand transitions data
to the Onboarding phase.
Phase 2: Onboarding (ONB)The onboarding phase focuses on transforming the accepted candidate
into an active employee. It includes creating onboarding task checklists, collecting documentation, pro-
visioning access, assigning resources, and initiating payroll and benefits. Automated notifications guide
both HR teams and new hires to ensure readiness before Day 1.
Phase 3: Offboarding (OFF)This phase manages the structured and compliant exit of employees. It
covers resignation or termination initiation, clearance workflows, access revocation, and final settlements.
## 5

Integration with payroll, IT, and facilities ensures that all assets are recovered, benefits are closed, and
access rights are securely revoked.
Together, these phases form aclosed-loop lifecyclethat supports continuous HR operations, linking
recruitment decisions directly to onboarding preparation and offboarding compliance. This ensures tra-
ceability, efficiency, and security across the entire employee journey.
## Leaves Subsystem
## Leaves Subsystem Description
The Leaves Management Module is a core component of the HR system designed to simplify and automate
the full leave lifecycle for employees, managers, and HR personnel. This module serves three primary
functions:
•Policy Configuration and Compliance: The system enables HR Administrators to define and manage
all leave policies and entitlement structures. This includes configuring specific leave types (such as
Annual, Sick/Medical, Mission, and Marriage leave), setting eligibility rules, accrual rates, maximum
carry-over caps, and defining public holidays and blocked days which are automatically considered
in leave calculations.
•Request and Approval Workflow: Employees utilize a self-service portal to submit new leave requests,
modify or cancel existing ones, and upload required supporting documents (e.g., doctor’s notes for
medical leave). Requests follow a multi-level approval chain, typically involving the Direct Manager
and the HR Manager (who finalizes the request for compliance verification and can override a
manager’s decision if needed).
•Tracking and Integration: The module provides real-time visibility for all users to track their current
leave balance (Accrued, Taken, Remaining, Pending, Carry-over) and past leave history. Upon final
approval, the system automatically updates leave balances and syncs with the Time Management
and Payroll modules to ensure accurate handling of salary deductions, adjustments, and final sett-
lements, such as encashment of unused annual leave. Managers are also able to monitor and flag
irregular leave patterns for corrective action.
## Requirements
For the requirements of this subsystem, please check the Leaves sheet in this file: HR System
Requirements file.
## Leaves Management Subsystem Workflow
This detailed workflow outlines the essential steps of the Leaves Management Subsystem, structured
across Policy Setup, Request Management, and Monitoring.
Phase 1: Policy Configuration and Setup (HR Admin / System Admin)
This foundational phase establishes all leave-related rules, entitlements, and workflows that govern the
operation of the Leaves Module.
The process begins withdefining the core leave types and categories. The HR Admin creates leave
types such asAnnual, Sick, Maternity,andUnpaid Leave(REQ-006),etc. Each leave type is assigned
a unique code and linked to its relevant category, indicating whether it should be deducted from the
employee’s annual balance or not.
Next, the HR Adminconfigures entitlement rules(REQ-007). These define how many days an em-
ployee is eligible for, based on tenure, grade, or contract type, and must comply with the national labor
## 6

law. Vacation Packages (BR 7) are set accordingly, and in some cases, personalized entitlements are
assigned to individual employees.
Following this, the HR Admin definesaccrual, carry-over, and reset parameters(REQ-003, REQ-
040, REQ-041). Accrual rules specify whether leave days accumulate monthly, quarterly, or annually.
Importantly, accrual must pause during unpaid leave or suspension (BR 11). A criterion date (e.g., Hire
Date or Work Receiving Date) is chosen for resetting leave balances each cycle.
Once these rules are in place, theSystem Admin configures approval workflows and system
integrations(REQ-009). The multi-level approval chain is mapped according to each position in the
organizational structure. Additionally, each leave type is linked to corresponding payroll pay codes (BR 6),
ensuring that once approved, leave data syncs automatically with both Payroll and Time Management
## (REQ-042).
Finally, the HR Adminsets up organizational calendars and blocked days(REQ-010). National
and company holidays are uploaded, and leave block periods are defined (BR 55). Leave durations are
calculated net of non-working days, ensuring weekends and public holidays are excluded (BR 23).
Key Outcome:A fully configured and policy-compliant foundation for leave management, integrating
Payroll and Time systems.
Phase 2: Leave Request and Approval (Core Transaction Lifecycle)
This phase represents the core transactional flow covering submission, validation, review, and final ap-
proval of a leave request.
The process begins when anemployee submits a leave request(REQ-015). The employee selects the
leave type, specifies the date range, provides justification, and attaches supporting documentation when
required for example, a medical certificate for sick leave exceeding one day (REQ-016). The system allows
submission of post-leave requests within a maximum configured grace period (REQ-031).
Upon submission, thesystem automatically validatesthe request. It checks eligibility (BR 8), availa-
ble balance (BR 31), overlap with existing approved leaves, and potential team scheduling conflicts (BR 28,
BR 31). If the total requested leave exceeds entitlement, the system either converts the excess to unpaid
leave or blocks the request (BR 29).
Once validated, the request moves to themanagerial approval stage. The request is routed to the
employee’s Line Manager( Department Head), in accordance with the reporting structure (REQ-020). The
manager reviews and either approves or rejects the request (REQ-021/022). Delegation is possible during
the manager’s absence (REQ-023), and if no action is taken within 48 hours, the request auto-escalates
## (BR 28).
After managerial approval, theHR Admin performs a compliance review(REQ-025). The HR
Admin verifies that the request aligns with company policy, validates attached documents (REQ-028),
and ensures cumulative limits such as maximum sick leave per year are respected (BR 41). In exceptional
cases, HR has authority to override a manager’s decision (REQ-026).
The final step involvessystem-driven synchronization and notification(REQ-029, REQ-030, REQ-
042). Once approved, the system updates the employee’s leave balance in real time, notifies all stake-
holders, blocks the employeeâs attendance record in the Time Management module, and adjusts payroll
components accordingly. If unapproved absences are later identified, HR may apply retroactive deductions
from vacation balances (BR 19).
Key Outcome:End-to-end digital handling of leave requests, ensuring compliance, transparency, and
automated integration with Payroll and Time Management.
Phase 3: Tracking, Monitoring, and Auditing
The final phase ensures ongoing accuracy, compliance, and traceability of all leave-related data.
The system continuouslyaccrues leave daysfor eligible employees (REQ-040), automatically adding
them to balances based on employment type and length of service. At the end of each cycle, the sys-
## 7

tem executesyear-end processing(REQ-041), applying carry-forward rules and ensuring caps (e.g.,
maximum 45 days) and expiry policies are enforced.
When discrepancies or exceptional cases occur,HR Admins may perform manual adjustments
(REQ-013). Every manual change is logged with timestamp, HR user ID, and justification to maintain a
full audit trail (BR 17).
Finally, duringemployee offboarding or termination(OFF-013), HR ensures all remaining leave
balances are settled. Based on final settlement rules (BR 52), remaining days are either encashed or
deducted. The encashment follows the standard formula:
EncashmentAmount=DailySalaryRate×N umberof U nusedLeaveDays(cappedat30)
## (BR 53).
Key Outcome:Continuous compliance monitoring and accurate leave reconciliation, ensuring integrity
during audits and final settlements.
## Payroll Subsystems
## Description
The Payroll Module is a core component of the HR system that automates and secures the entire payroll
process, from importing employee data and calculating salaries to managing deductions, benefits, and final
disbursements. It enables payroll administrators to ensure timely and accurate payments, compliance with
tax and labor regulations, and seamless integration with accounting and banking systems. Managers gain
oversight through payroll summaries, approval workflows, and financial alignment, while employees access
self-service features to view payslips, track earnings, and manage tax documents. With built-in policy
compliance, secure role-based access, automated notifications, audit trails, and comprehensive reporting,
the module enhances accuracy, transparency, and efficiency in compensation management, supporting
both employee satisfaction and institutional accountability.
Note:Payroll is divided into three SubSytems, each of which is related to the other, so make sure to
carefully read them to understand the flow.
Requirements, Dependencies, and Business Rules
For the requirements of this subsystem, please check the Payroll sheet in this file :HR
System Requirements file.
Payroll Configuration & Policy Setup subSystem
## Description
This business process covers the initial and ongoing setup of payroll rules, ensuring that the system re-
flects the organization’s compensation structure, benefits policies, and statutory requirements. It includes
defining salary structures based on employee contract types, setting up allowances and deductions (such
as transportation, taxes, and insurance), and configuring rules for unpaid leave, misconduct penalties.
Legal and policy requirements must also be embedded into the system, ensuring compliance with tax
codes, labor laws, and organizational regulations. The system should support role-based access, allowing
authorized payroll administrators to configure rules while restricting sensitive data This setup use case
establishes the foundation upon which accurate and compliant payroll execution can occur.
So, This epic establishes the foundation of the payroll system. It focuses on configuring company-level
policies, salary structures, legal rules, and system settings that control every subsequent payroll calculati-
on. The epic progresses through phases that begin with defining organizational parameters, then expand
## 8

into taxation, benefits, and compliance automation. Each phase builds toward a secure, fully validated
environment where every configuration is audit-logged and policy-enforced.
## Workflow
This epic defines all payroll rules, pay structures, and compliance settings that govern salary calculations.
It progresses through five key phases to ensure data integrity, approval control, and legal compliance before
execution begins.
•Phase 1 – Define Structure:Payroll Specialist configures core elements — policies, pay grades,
pay types, allowances, signing bonuses , and resignation/termination benefits.
•Phase 2 – Embed Compliance:Legal Admin adds tax rules, updates legal changes, and Payroll
Specialist set insurance brackets to enforce labor-law compliance.
•Phase 3 – Configure System:System Admin defines company-wide settings and backup routines
to secure configuration data.
•Phase 4 – Approve Configuration:Payroll Manager reviews and approves or rejects all confi-
gurations settings including system admin ones or changes before activation.
•Phase 5 – HR Oversight:HR Manager reviews, approves or reject, updates and deletes insurance
rules to reflect new policies.
Outcome:All payroll setup data becomes validated, version-controlled, and ready for the Payroll Pro-
cessing epic, ensuring every salary run follows authorized and compliant configurations.
Payroll Processing & Execution subSystem
## Description
This business process governs the monthly or periodic operation of payroll, where employee data is
processed into finalized salaries. Payroll specialists initiate payroll runs, which get gross salary from
pay grades, apply all configured deductions(taxes, insurance, penalties), and produce net salaries. The
system must allow simulations of payroll results before confirmation, enabling the payroll manager to
identify anomalies (missing bank account,etc) and make corrections prior to execution. Once validated,
the payroll batch can be locked, approved, and passed on for payment processing. The system should flag
exceptions, such as payment failures, retroactive adjustments, or disputed payslips, while maintaining
full traceability of actions taken. Security controls ensure that only authorized personnel can finalize or
execute payroll runs, and that data integrity is protected throughout the process. This use case ensures
that salaries are processed accurately, on time, and in full compliance with both company policies and
external regulations.
So, this epic operationalizes the configured rules into actual salary calculations. It manages end-to-end
payroll execution: from initiation, simulation, and validation to final approvals and disbursement. The
workflow evolves through structured phases that add automation, approval layers, and exception handling
to ensure every payment is correct, auditable, and timely
## Workflow
This epic governs the monthly payroll cycle, converting configured data into finalized salary payments. It
covers initiation, validation, approvals, execution, and exception handling to ensure accurate, timely, and
compliant payroll processing. All operations are traceable, multi-level approved, and aligned with legal
and financial controls.
## 9

•Phase 0 – Pre-Run Reviews & Approvals:Payroll Specialists review, edit and approve or
reject any pending signing bonuses, resignation, and termination benefits before starting payroll
initiation to ensure input data integrity.
•Phase 1 – Payroll Initiation:Payroll Specialists review the payroll period to approve or reject
it to ensure it matches the current cycle. In case of rejection, they can manually edit the period
and restart the initiation. If approved, Payroll Specialists can directly start payroll initiation.
•Phase 1.1 – Payroll Draft Generation:The goal of this phase is to generate a draft version of
the payroll run. It consists of three sub-phases:
– Phase 1.1.A – Fetching Employees and Checking HR Events:The system fetches em-
ployees by department and checks for HR events (normal, new hire, resignation, termination).
For newly hired employees, signing bonuses are processed in their calculation, while for resigned
or terminated employees, termination and resignation benefits are included accordingly.
– Phase 1.1.B – Salary Calculations:The goal of this phase is to calculate the net salary
after applying penalties if applicable, based on the employee’s pay grade.
It starts by calculating deductions as:Net Salary = Gross (from Pay Grade)−Taxes−
## Insurance.
Then, the final paid salary is calculated as:Final Salary = Net−Penalties (missing hours,
unpaid days, etc.).
– Phase 1.1.C – Draft Generation:The draft payroll is then generated with all details and
full breakdowns.
•Phase 2 – Payroll Draft Review:The goal of this phase is for the system to automatically flag
anomalies such as missing bank details or negative net pay for correction. The payroll run status
becomesUnder Review.
•Phase 3 – Review & Approval:The goal of this phase is to close the payroll cycle through a
hierarchy of approvals. First, Payroll Specialists review theUnder Reviewpayroll in the preview
dashboard and publish it for Payroll Manager and Finance Staff review and approval.
Payroll Manager reviews the payroll and resolves any exceptions. If approved, the status changes
toWaiting Finance Staff Approval.
In case of rejection, the manager must specify a reason, and Payroll Specialists are notified to restart
the cycle after manual adjustments.
Finance Staff then review the payroll. If approved, Payroll Manager is notified to lock/freeze the
payroll cycle and payment status is Paid now.
In case of rejection, Finance Staff must specify a reason, and Payroll Specialists are notified to
restart the cycle after adjustments.
Payroll Manager can exceptionally unfreeze a payroll cycle by entering a justification.
•Phase 5 – Execution:Upon approval, Payroll Specialists allow the system to automatically
generate and distribute detailed payslips according to the defined business rules.
Outcome:Payroll data transitions from configured rules to approved, auditable payments. The process
enforces multi-level authorization, legal compliance, and seamless integration with financial subsystems,
ensuring accurate and traceable salary disbursements every cycle.
Payroll Tracking, Transparency & Employee Self-Service subSystem
## Description
This business process focuses on employee-facing and oversight features, ensuring transparency, accessi-
bility, and trust in the payroll system. Employees must be able to securely access their payslips online,
with detailed breakdowns of salary components, deductions, and adjustments. They should also be able
to track status of their payroll, Additionally, the system should allow employees to download historical
## 10

payslips, generate tax or insurance certificates, and submit inquiries or disputes related to their salary.
From an oversight perspective,. This business process closes the loop by empowering employees, enhancing
transparency, and embedding compliance oversight into the payroll lifecycle.
## Workflow
This epic focuses on transparency, employee empowerment, and financial accountability. It allows em-
ployees to access payslips, submit claims, and view deductions while enabling Payroll, Finance, and HR
teams to approve, refund, and audit these activities.
•Phase 1 – Employee Self-Service:Employees can view and download payslips, check payslip
status, and see details such as base salary, leave compensation, transportation allowances, tax and
insurance deductions, and other itemized contributions or penalties. They can also view historical
salary records, download tax documents , dispute payroll errors, submit reimbursement claims and
track claim and dispute status.
•Phase 2 – Operational Reports:Payroll specialists generate reports by department, Finance
Staff produce month-end and year-end summaries, and compile reports on taxes, insurance con-
tributions, and benefits. These outputs support compliance, cost allocation, and overall payroll
performance evaluation.
•Phase 3 – Disputes and Claim Approval/Rejection:Payroll Specialists review and approve
or reject employee disputes and expense claims. Payroll Managers confirm approvals, while Finance
staff are notified of approved records for visibility and further processing.
•Phase 4 – Refund Process:Finance staff generate refunds for approved disputes and expense
claims. This ensures employees receive reimbursements or corrections automatically in the next
payroll cycle, maintaining accountability and audit readiness.
Outcome:The workflow establishes a transparent, employee-centric payroll ecosystem. Employees gain
full visibility over their earnings and deductions, while Payroll and Finance teams maintain efficient
approval chains, automated refunds, and accurate reporting for compliance and auditing.
## 11

## Timeline
•Milestone 1 (Week 1) Deadline: 17/11/2025
a) Set up project structure and design database schema (Models).
b) Integration Foundation: Each subsystem should effectively communicate with the other de-
pendent subsystems (whether in or out dependency) through dummy data.
•Milestone 2 (Weeks 2-3) Deadline: 1/12/2025
Develop the back-end of the application.
•Milestone 3 (Weeks 4-5) Deadline: 15/12/2025
Develop the front-end and deploy the application.
Each submission will have its own form and you will be notified with the exact dates through notification
system.
## Technology Stack
•Frontend:Nextjs with Typescript.
•Backend:Nestjs with Typescript.
•Database:MongoDB.
•Authentication:JSON Web Tokens (JWT).
•Infrastructure:Deploy on cloud services like Heroku or vercel.
•Backend-Frontend Integration:Axios is suggested.
## Deliverables
•Fully functional HR Management software application deployed to a cloud platform.
•Source code on GitHub with history and branch for each feature. Kindly note that each subsystem
will have its own github repo.
## 12