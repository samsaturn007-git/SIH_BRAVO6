


export const emailService = {
  async sendEmail(to: string, subject: string, message: string) {
    try {
      
      if (Notification.permission === 'granted') {
        new Notification('Traffic Alert', {
          body: `High traffic alert detected! Sending email...`,
          icon: '/favicon.ico',
          tag: 'traffic-alert',
          silent: false
        });
      }

      
      console.log('=== TRAFFIC ALERT EMAIL ===');
      console.log('From: sender@example.com');
      console.log('To:', to);
      console.log('Subject:', subject);
      console.log('Message:', message);
      console.log('========================');

      
      await new Promise(resolve => setTimeout(resolve, 1000));

      
      
      
      
      
      
      
      
      
      if (Notification.permission === 'granted') {
        new Notification('Alert Sent', {
          body: `Traffic alert would be sent to ${to}\n\nNOTE: This is a development version. In production, actual emails will be sent.`,
          icon: '/favicon.ico',
          tag: 'traffic-alert-sent',
          silent: false
        });
      }

      return true;
    } catch (error) {
      console.error('Error sending email:', error);

      
      if (Notification.permission === 'granted') {
        new Notification('Alert Error', {
          body: 'Failed to send traffic alert email. System will continue monitoring.',
          icon: '/favicon.ico',
          tag: 'traffic-alert-error',
          silent: false
        });
      }

      return false;
    }
  }
};