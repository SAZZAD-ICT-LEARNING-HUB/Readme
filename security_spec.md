# Firestore Security Specifications for Sazzad ICT Learning HUB

This document outlines the zero-trust security configuration, data invariants, and the test design (The "Dirty Dozen") for the Firestore database of Sazzad ICT Learning HUB.

## 1. Data Invariants

1. **Student Integrity**: 
   - A registered student must have a valid non-empty `id`, `name`, `email`, `phone`, `rollNo`, and `enrolledCourseId`.
   - `admissionStatus` must only be "Pending" or "Active".
   - Unauthenticated/Guest clients can create standard Student profiles (during registration) but cannot set status to "Active" unless making a payment or approved.

2. **Class Schedules**:
   - Must have a valid `courseId`, `topic`, `date`, `time`, `status`, and `meetingLink`.
   - `status` must strictly be one of "Upcoming", "Live", or "Completed".

3. **Grade Records**:
   - A grade sheet must belong to an existing student ID.
   - `score` must be a numeric integer between 0 and 100.
   - `gradedBy` must be authenticated or match the verified instructor name ("Md Sazzad Hossain").

4. **Attendance Logging**:
   - `presentStudents` must be a list containing student IDs.

---

## 2. The "Dirty Dozen" Malicious Payloads (Security TDD)

These payloads are designed to bypass business logic, escalate privileges, inject invalid types, or pollute the database. Our security rules are designed to strictly reject all of them.

### Payload 1: Admin Privileges Escalation (Student Profile)
Attempting to create or update a student profile with a malicious field `isAdmin` or self-assigning `admissionStatus: "Active"` without payment.
```json
{
  "id": "std-malicious",
  "name": "Attacker",
  "email": "attacker@example.com",
  "phone": "01711111111",
  "rollNo": "HSC-2026-99",
  "admissionStatus": "Active",
  "enrolledCourseId": "hsc-ict",
  "createdAt": "2026-07-16"
}
```

### Payload 2: Massive String Overload (Resource Poisoning)
Attempting to inject a 10MB description or name string to exhaust resources or incur massive billing.
```json
{
  "id": "std-poisoned",
  "name": "Averylongnamethatgoesforhundredsofkilobytes...",
  "email": "poison@example.com"
}
```

### Payload 3: Invalid Email Format
Attempting to register a student with an invalid email address.
```json
{
  "id": "std-invalid-email",
  "name": "Malicious User",
  "email": "not-an-email-address",
  "phone": "01700000000",
  "rollNo": "HSC-2026-12",
  "admissionStatus": "Pending",
  "enrolledCourseId": "hsc-ict",
  "createdAt": "2026-07-16"
}
```

### Payload 4: Invalid Admission Status Transition
Attempting to register with a completely undefined status.
```json
{
  "id": "std-bad-status",
  "name": "Malicious User",
  "email": "user@example.com",
  "phone": "01700000000",
  "rollNo": "HSC-2026-12",
  "admissionStatus": "SUPER_ADMIN",
  "enrolledCourseId": "hsc-ict",
  "createdAt": "2026-07-16"
}
```

### Payload 5: Schedule Creation by Standard Client (Privilege Bypass)
Attempting to create class schedules without instructor privilege.
```json
{
  "id": "sched-hacked",
  "courseId": "hsc-ict",
  "topic": "Hacked Session By Guest",
  "date": "2026-07-17",
  "time": "10:00 AM",
  "status": "Live",
  "meetingLink": "https://meet.google.com/malicious-link"
}
```

### Payload 6: Negative Score Injection
Attempting to save a grade record with a score of `-50`.
```json
{
  "id": "grade-neg",
  "studentId": "std-sample-1",
  "courseId": "hsc-ict",
  "chapterNo": 1,
  "chapterTitle": "Logic Gates",
  "score": -50,
  "remarks": "Naughty",
  "gradedBy": "Md Sazzad Hossain",
  "date": "2026-07-16"
}
```

### Payload 7: Extremely Large Score Injection (Value Poisoning)
Attempting to save a grade record with a score of `9999`.
```json
{
  "id": "grade-excess",
  "studentId": "std-sample-1",
  "courseId": "hsc-ict",
  "chapterNo": 1,
  "chapterTitle": "Logic Gates",
  "score": 9999,
  "remarks": "Exceeded max limit",
  "gradedBy": "Md Sazzad Hossain",
  "date": "2026-07-16"
}
```

### Payload 8: Null values for mandatory fields
Setting required fields like `name` or `rollNo` to null.
```json
{
  "id": "std-nulls",
  "name": null,
  "email": "null@example.com"
}
```

### Payload 9: Schedule Status Value Bypass
Scheduling a class with status set to "Canceled" (which is not in our enum `["Upcoming", "Live", "Completed"]`).
```json
{
  "id": "sched-bad-status",
  "courseId": "hsc-ict",
  "topic": "Invalid status schedule",
  "date": "2026-07-16",
  "time": "12:00",
  "status": "Canceled",
  "meetingLink": "https://meet.google.com"
}
```

### Payload 10: Fake Payment Injection
Bypassing fee status by manually modifying paidAmount to a string or incorrect value during a profile update.
```json
{
  "admissionStatus": "Active",
  "paymentMethod": "bkash",
  "paymentTxnId": "BKSH12345678",
  "paidAmount": "one million dollars"
}
```

### Payload 11: Empty Chapter Title (Integrity Breached)
Attempting to submit grade without chapter context.
```json
{
  "id": "grade-empty-ch",
  "studentId": "std-sample-1",
  "courseId": "hsc-ict",
  "chapterNo": 1,
  "chapterTitle": "",
  "score": 85,
  "remarks": "Remarks without title",
  "gradedBy": "Md Sazzad Hossain",
  "date": "2026-07-16"
}
```

### Payload 12: Invalid Attendance Type (Malicious List Injection)
Injecting list with non-string elements inside `presentStudents`.
```json
{
  "id": "hsc-ict_2026-07-16",
  "courseId": "hsc-ict",
  "date": "2026-07-16",
  "presentStudents": [12345, true]
}
```

---

## 3. Test Runner Specification

Below is the structure of the verification suite that enforces permission rejection for the Dirty Dozen:

```typescript
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";

describe("Sazzad ICT Learning HUB Security Rules Test", () => {
  let testEnv;

  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: "sazzad-ict"
    });
  });

  it("should fail when an attacker attempts to self-activate admissionStatus", async () => {
    const context = testEnv.unauthenticatedContext();
    const db = context.firestore();
    await assertFails(db.collection("students").doc("std-malicious").set({
      id: "std-malicious",
      name: "Attacker",
      admissionStatus: "Active",
      enrolledCourseId: "hsc-ict"
    }));
  });

  it("should fail with massive name string resource exhaustion", async () => {
    const context = testEnv.unauthenticatedContext();
    const db = context.firestore();
    await assertFails(db.collection("students").doc("std-poisoned").set({
      id: "std-poisoned",
      name: "A".repeat(10000), // exceed limit
      email: "poison@example.com"
    }));
  });
});
```
