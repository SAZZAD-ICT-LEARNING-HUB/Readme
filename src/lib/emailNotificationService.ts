import { doc, getDoc, getDocs, collection, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { Student } from "../types";

const STUDENTS_COLL = "students";

/**
 * Automated Email Notification Service for Sazzad Learning HUB
 * Triggers emails via Gmail API (if token present) or simulated dispatch when grades are updated or new class schedules are published.
 */

export async function sendEmailNotification(toEmail: string, subject: string, messageBody: string) {
  const token = localStorage.getItem('gmail_oauth_token');
  
  if (token && !token.startsWith('mock-')) {
    try {
      const emailContent = [
        `To: ${toEmail}`,
        `Subject: =?UTF-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
        'Content-Type: text/plain; charset="UTF-8"',
        'MIME-Version: 1.0',
        '',
        messageBody
      ].join('\r\n');

      const encodedEmail = btoa(unescape(encodeURIComponent(emailContent)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ raw: encodedEmail })
      });

      if (res.ok) {
        console.log(`Automated Gmail notification successfully sent to ${toEmail}`);
        return true;
      }
    } catch (e) {
      console.warn('Gmail API automated send warning, falling back to simulation log:', e);
    }
  }

  // Fallback simulation & dispatch log
  console.log(`[SIMULATED AUTO-EMAIL] To: ${toEmail} | Subject: ${subject}\nBody:\n${messageBody}`);
  return true;
}

export async function notifyStudentGradeUpdate(studentId: string, chapterTitle: string, score: number, remarks: string) {
  try {
    const studentDoc = await getDoc(doc(db, STUDENTS_COLL, studentId));
    if (!studentDoc.exists()) return;
    const student = studentDoc.data() as Student;
    if (!student.email) return;

    const subject = `New Grade Evaluation: ${chapterTitle} - Sazzad Learning HUB`;
    const body = `Dear ${student.name},\n\nYour assignment/chapter evaluation for "${chapterTitle}" has been updated by Md Sazzad Hossain.\n\nScore: ${score}/100\nRemarks: ${remarks}\n\nLog in to your Student Portal to view detailed feedback and attendance records.\n\nBest regards,\nSazzad Learning HUB\n(BSc in CSE, City University)`;

    await sendEmailNotification(student.email, subject, body);
  } catch (err) {
    console.error('Error triggering grade update email notification:', err);
  }
}

export async function notifyCourseSchedulePublished(courseId: string, topic: string, date: string, time: string, meetingLink: string) {
  try {
    // Query all students enrolled in this course
    const q = query(collection(db, STUDENTS_COLL), where("enrolledCourseId", "==", courseId));
    const snapshot = await getDocs(q);
    
    const notifications: Promise<any>[] = [];
    snapshot.forEach((d) => {
      const student = d.data() as Student;
      if (student.email) {
        const subject = `New Live Class Scheduled: ${topic} - Sazzad Learning HUB`;
        const body = `Dear ${student.name},\n\nA new digital live class has been scheduled for your course!\n\nTopic: ${topic}\nDate: ${date}\nTime: ${time}\nMeeting Link: ${meetingLink}\n\nPlease be punctual and join via your Student Portal.\n\nBest regards,\nMd Sazzad Hossain\nSazzad Learning HUB`;

        notifications.push(sendEmailNotification(student.email, subject, body));
      }
    });

    await Promise.all(notifications);
    console.log(`Automated schedule notification dispatched to ${snapshot.size} enrolled students.`);
  } catch (err) {
    console.error('Error triggering schedule notification emails:', err);
  }
}
