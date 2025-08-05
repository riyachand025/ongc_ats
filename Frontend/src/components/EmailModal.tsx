import React, { useState, useEffect } from 'react';
import { Applicant } from '../types/applicant';
import { X, Send, Mail, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface EmailModalProps {
  recipients: Applicant[];
  emailType: 'approval' | 'shortlisted';
  onClose: () => void;
  onSend: () => void;
}

const EmailModal: React.FC<EmailModalProps> = ({ recipients, emailType, onClose, onSend }) => {
  const { token } = useAuth();
  const [emailsSent, setEmailsSent] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);
  const [sentCount, setSentCount] = useState(0);
  const [attachTemplate, setAttachTemplate] = useState(true);
  const [lastSerial, setLastSerial] = useState(0); // New state to track the last serial number

  // Load previously sent emails and the last serial number from localStorage
  useEffect(() => {
    const sentEmails = localStorage.getItem(`ongc-sent-emails-${emailType}`);
    if (sentEmails) {
      setEmailsSent(new Set(JSON.parse(sentEmails)));
    }

    const savedLastSerial = localStorage.getItem('ongc-last-sail-serial');
    if (savedLastSerial) {
      setLastSerial(parseInt(savedLastSerial, 10));
    }
  }, [emailType]);

  const generateRegistrationNumber = (serial: number) => {
    const year = new Date().getFullYear();
    return `SAIL-${year}-${String(serial).padStart(4, '0')}`;
  };

  const generateApprovalEmail = (applicant: Applicant, serial: number) => {
    // ... (rest of the function is the same, no changes needed here) ...
    const registrationNumber = generateRegistrationNumber(serial);
    const term = applicant.term === 'Summer' ? 'ग्रीष्मकालीन' : 'शीतकालीन';
    const termEng = applicant.term;
    const name = applicant.name;
    const trainingArea = applicant.areasOfTraining || 'B.E/B.Tech Computer Science';
    const title = applicant.gender === 'Female' ? 'Ms.' : 'Mr.';

    return `नमस्ते,

प्रिय ${title} ${name},

ओएनजीसी देहरादून में ${term}/${termEng.toLowerCase()} प्रशिक्षण हेतु आपका आवेदन प्राप्त हुआ है।
आपकी पंजीकरण संख्या है: ${registrationNumber}

आपका प्रशिक्षण हेतु अनुरोध (${trainingArea}) विचाराधीन है।

कृपया संलग्न आवेदन फॉर्म का प्रिंट लें एवं संस्थान से अनुशंसा पत्र (निर्धारित प्रारूप में) प्राप्त करें।

पूर्ण आवेदन पत्र एवं आवश्यक संलग्नकों सहित निम्न पते पर प्रेषित करें:

कार्यालय प्रभारी – सेल (SAIL)
307-तीसरी मंज़िल, ओएनजीसी अकादमी
कौलागढ़ रोड, देहरादून – 248195
आपका आवेदन पत्र 30 अप्रैल 2025 तक अवश्य प्राप्त हो जाना चाहिए।

कृपया ध्यान दें कि यह केवल आवेदन की पावती है तथा प्रशिक्षण का आश्वासन नहीं है।

प्रशिक्षण की अंतिम पुष्टि (जिसमें मेंटर का विवरण शामिल होगा) केवल दस्तावेजों के प्राप्त होने एवं उनके सत्यापन के पश्चात ही दी जाएगी।

इस ईमेल का उत्तर न दें। अधिक जानकारी हेतु sailoa@ongc.co.in पर संपर्क करें तथा पंजीकरण संख्या अवश्य बताएं।

सादर,

I/c – SAIL का कार्यालय

Namaste,

Dear ${title} ${name},

Your application for ${termEng}/Winter Training at ONGC Dehradun has been received.
Your registration number is: ${registrationNumber}

Your request for training in the area(s) of ${trainingArea} is under consideration.

Please take a printout of the attached application form and obtain a recommendation letter from your institute in the prescribed format.

Submit the completed application form along with all required enclosures to the following address:

Officer In-Charge – SAIL (Student Academic Interface Learning)
307-Third Floor, ONGC Academy
KDMIPE Campus, Kaulagarh Road, Dehradun – 248195
Please ensure that your completed application reaches us by 30th April 2025.

Kindly note that this is only an acknowledgment of your application and does not guarantee allocation of training at ONGC.

Final confirmation of training (including mentor details) will be emailed only after receipt and verification of the submitted documents.

Please do not reply to this email. For any queries, contact us at sailoa@ongc.co.in and mention your registration number in all correspondence.

Thank you and regards,

Office of I/c – SAIL`;
  };

  const generateShortlistedEmail = (applicant: Applicant, serial: number) => {
    // ... (rest of the function is the same, no changes needed here) ...
    const registrationNumber = generateRegistrationNumber(serial);
    const term = applicant.term === 'Summer' ? 'ग्रीष्मकालीन' : 'शीतकालीन';
    const name = applicant.name;
    const mobile = applicant.mobileNo;
    const mentorName = applicant.mentorName || 'Mr. AJAY BISHT';
    const mentorDesignation = applicant.mentorDesignation || 'General Manager (Programming)';
    const mentorMobile = applicant.mentorMobileNo || '9428007168';
    const mentorLocation = applicant.mentorLocation || 'GEOPIC, ONGC Dehradun';

    return `प्रिय ${name}

(Mob. No. ${mobile})

(रजिस्ट्रेशन /Reg. No. : ${registrationNumber})

सेल-ओएनजीसी अकादमी की ओर से सादर नमस्कार !
... (rest of the content) ...
`;
  };

  const eligibleRecipients = recipients.filter(recipient => !emailsSent.has(recipient.email));
  const alreadySentCount = recipients.length - eligibleRecipients.length;

  const handleSendEmails = async () => {
    setSending(true);
    setSentCount(0);
    let currentSerial = lastSerial; // Start from the last saved serial number

    for (let i = 0; i < eligibleRecipients.length; i++) {
      const recipient = eligibleRecipients[i];
      currentSerial += 1; // Increment for each new email

      try {
        const emailContent =
          emailType === 'approval'
            ? generateApprovalEmail(recipient, currentSerial)
            : generateShortlistedEmail(recipient, currentSerial);

        const subject =
          emailType === 'approval'
            ? `ONGC Dehradun - Application Acknowledgment (Reg: ${generateRegistrationNumber(currentSerial)})`
            : `ONGC Dehradun - Training Confirmation (Reg: ${generateRegistrationNumber(currentSerial)})`;

        const response = await fetch('/api/send-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('ongc-auth-token')}`
          },
          body: JSON.stringify({
            to: recipient.email,
            subject: subject,
            html: `<pre style="font-family: Arial, sans-serif; white-space: pre-wrap; font-size: 12px;">${emailContent}</pre>`,
            text: emailContent,
            attachTemplate: attachTemplate,
            applicantData: recipient,
            registrationNumber: generateRegistrationNumber(currentSerial), // Pass the generated registration number to the API
          })
        });

        const result = await response.json();

        if (result.success) {
          console.log(`Email sent successfully to ${recipient.email}`);
          const newSentEmails = new Set([...emailsSent, recipient.email]);
          setEmailsSent(newSentEmails);
          setSentCount(prevCount => prevCount + 1);

          localStorage.setItem(`ongc-sent-emails-${emailType}`, JSON.stringify([...newSentEmails]));
          setLastSerial(currentSerial); // Update state
          localStorage.setItem('ongc-last-sail-serial', currentSerial.toString()); // Save to localStorage
        } else {
          console.error(`Failed to send email to ${recipient.email}:`, result.message);
        }

      } catch (error: any) {
        console.error(`Error sending email to ${recipient.email}:`, error);
      }

      if (i < eligibleRecipients.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    setSending(false);
    setTimeout(() => {
      onSend();
    }, 2000);
  };

  return (
    // ... (The JSX remains the same, with two minor updates) ...
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
              <Mail className="w-6 h-6 text-blue-600" />
              <span>
                Send {emailType === 'approval' ? 'Approval' : 'Training Confirmation'} Emails
              </span>
            </h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Email Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-blue-700">Total Recipients</p>
              <p className="text-2xl font-bold text-blue-900">{recipients.length}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-green-700">Ready to Send</p>
              <p className="text-2xl font-bold text-green-900">{eligibleRecipients.length}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-gray-700">Already Sent</p>
              <p className="text-2xl font-bold text-gray-900">{alreadySentCount}</p>
            </div>
          </div>

          {alreadySentCount > 0 && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-yellow-600" />
                <span className="text-sm font-medium text-yellow-800">
                  {alreadySentCount} recipient{alreadySentCount !== 1 ? 's have' : ' has'} already received this email and will be skipped.
                </span>
              </div>
            </div>
          )}

          {/* Recipients List */}
          <div className="mb-6">
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              Recipients ({eligibleRecipients.length} new)
            </h4>
            <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-lg">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recipients.map((recipient, index) => (
                    <tr key={index} className={emailsSent.has(recipient.email) ? 'bg-gray-50' : ''}>
                      <td className="px-4 py-2 text-sm text-gray-900">{recipient.name}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">{recipient.email}</td>
                      <td className="px-4 py-2">
                        {emailsSent.has(recipient.email) ? (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                            Already Sent
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                            Ready
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Email Preview */}
          <div className="mb-6">
            <h4 className="text-lg font-medium text-gray-900 mb-3">Email Preview</h4>
            
            {/* Attachment Option */}
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={attachTemplate}
                  onChange={(e) => setAttachTemplate(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-blue-900">
                  Attach Application Form Template (PDF)
                </span>
              </label>
              <p className="text-xs text-blue-700 mt-1">
                Students will receive a personalized ONGC internship application form pre-filled with their data.
              </p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg max-h-60 overflow-y-auto">
              <pre className="text-xs text-gray-700 whitespace-pre-wrap font-mono">
                {/* Updated: use `lastSerial + 1` for the preview */}
                {eligibleRecipients.length > 0 ? (
                  emailType === 'approval'
                    ? generateApprovalEmail(eligibleRecipients[0], lastSerial + 1)
                    : generateShortlistedEmail(eligibleRecipients[0], lastSerial + 1)
                ) : (
                  'No new recipients to send emails to.'
                )}
              </pre>
            </div>
          </div>

          {/* Sending Progress */}
          {sending && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <span className="text-sm font-medium text-blue-900">
                  Sending emails... {sentCount} of {eligibleRecipients.length} sent
                </span>
              </div>
              <div className="mt-2 w-full bg-blue-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(sentCount / eligibleRecipients.length) * 100}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Success Message */}
          {!sending && sentCount > 0 && sentCount === eligibleRecipients.length && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-800">
                  Successfully sent {sentCount} email{sentCount !== 1 ? 's' : ''} {attachTemplate ? 'with PDF attachment' : ''}!
                </span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              disabled={sending}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
            >
              {sending ? 'Sending...' : 'Cancel'}
            </button>
            {eligibleRecipients.length > 0 && (
              <button
                onClick={handleSendEmails}
                disabled={sending}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>
                  {sending
                    ? `Sending... (${sentCount}/${eligibleRecipients.length})`
                    : `Send ${eligibleRecipients.length} Email${eligibleRecipients.length !== 1 ? 's' : ''}${attachTemplate ? ' with PDF' : ''}`}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailModal;