# Centralized Access Monitoring System (CAMS)

## Overview

The **Centralized Access Monitoring System (CAMS)** is a Governance, Risk, and Compliance (GRC) platform designed to centralize the management of access requests, policy exceptions, firewall rule exceptions, new hire access provisioning, vendor access requests, and emergency access approvals.

The system provides a structured approval workflow, role-based access control, audit logging, compliance monitoring, and analytics dashboards to improve security governance and operational efficiency.

---

## Problem Statement

Organizations often manage access requests and policy exceptions through emails, spreadsheets, and manual processes, resulting in:

* Lack of centralized visibility
* Delayed approvals
* Orphaned access permissions
* Compliance violations
* Missing audit trails
* Increased security risks

CAMS addresses these challenges through a centralized and auditable workflow system.

---

## Key Features

### Access Exception Management

* Submit access exception requests
* Track request status
* Approval and rejection workflow
* Exception lifecycle tracking

### Firewall Exception Requests

* Firewall rule change requests
* Port opening approvals
* Network access management
* Risk assessment

### New Hire Access Management

* Employee onboarding requests
* Application access provisioning
* VPN and email access requests

### Vendor Access Management

* Third-party access requests
* Temporary vendor permissions
* Expiry-based access control

### Emergency Access Requests

* Temporary elevated access
* Production support requests
* Critical incident access approvals

### Approval Workflow

* Multi-stage review process
* Approval/Rejection comments
* Status tracking
* Decision history

### Audit Logging

* Complete activity tracking
* Immutable audit trail
* User action history
* Compliance reporting

### Analytics Dashboard

* Request trends
* Approval statistics
* Risk distribution
* Compliance metrics

---

## User Roles

### User

* Create requests
* View own requests
* Track approval status
* View request history

### Approval Team

* Review requests
* Approve requests
* Reject requests
* Add comments

### Audit Team

* Review compliance records
* View audit logs
* Monitor policy adherence

### Admin

* Manage users
* View all requests
* Generate reports
* Access dashboards

---

## System Workflow

```text
User
  ↓
Select Request Type
  ↓
Fill Request Form
  ↓
Submit Request
  ↓
Database Storage
  ↓
Approval Team Review
  ↓
Approve / Reject
  ↓
Audit Log Generation
  ↓
Dashboard & Reports
```

---

## Modules

### 1. Home Dashboard

Provides navigation to:

* Access Exception Requests
* Firewall Requests
* New Hire Requests
* Vendor Requests
* Emergency Requests

### 2. Access Exception Form

Captures:

* Application Name
* Access Type
* Business Justification
* Risk Level
* Expiry Date
* Supporting Documents

### 3. Firewall Request Form

Captures:

* Source IP
* Destination IP
* Port Number
* Protocol
* Business Need
* Duration

### 4. New Hire Access Form

Captures:

* Employee Information
* Department
* Manager
* Required Applications
* Access Requirements

### 5. Vendor Access Form

Captures:

* Vendor Details
* Company Information
* Requested Access
* Expiry Date

### 6. Emergency Access Form

Captures:

* Emergency Reason
* System Name
* Business Impact
* Duration

### 7. Approval Dashboard

Allows reviewers to:

* View pending requests
* Approve requests
* Reject requests
* Add review comments

### 8. Audit Logs

Displays:

* User Actions
* Approval Actions
* Status Changes
* Timestamps

### 9. Analytics Dashboard

Provides:

* Total Requests
* Pending Requests
* Approved Requests
* Rejected Requests
* Risk Analysis
* Compliance Metrics

---

## Technology Stack

### Frontend

* HTML5
* CSS3
* JavaScript
* Bootstrap / Tailwind CSS

### Backend

* Node.js
* Express.js

### Database

* SQLite / MySQL

### Security

* Role-Based Access Control (RBAC)
* Authentication
* Authorization
* Audit Logging

---

## Database Tables

### users

Stores user information and roles.

### access_exception_requests

Stores access exception requests.

### firewall_requests

Stores firewall rule exception requests.

### newhire_requests

Stores employee onboarding requests.

### vendor_requests

Stores vendor access requests.

### emergency_requests

Stores emergency access requests.

### approvals

Stores approval decisions and comments.

### audit_logs

Stores system activity records.

---

## Security Features

* Role-Based Access Control (RBAC)
* Approval Workflow Management
* Audit Trail Logging
* Request Status Tracking
* Risk Monitoring
* Compliance Visibility

---

## Future Enhancements

* Email Notifications
* Multi-Level Approval Workflow
* AI-Based Risk Scoring
* Active Directory Integration
* ServiceNow Integration
* Real-Time Security Monitoring
* Advanced Compliance Reporting

---

## Benefits

* Centralized Access Governance
* Improved Compliance
* Faster Approval Process
* Complete Audit Visibility
* Reduced Manual Effort
* Better Risk Management

---

## Project Team

Hackathon Project

Centralized Access Monitoring System (CAMS)

Governance, Risk & Compliance (GRC) Solution

---

## License

This project was developed for educational and hackathon purposes.
