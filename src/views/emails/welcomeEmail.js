module.exports = (user) => `
  <html>
    <head>
      <style>
        body {
          margin: 0;
          padding: 0;
          font-family: sans-serif;
          background: #f9fafb;
        }
        .email-container {
          max-width: 600px;
          margin: auto;
          background: #ffffff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
        }
        .email-header {
          background: linear-gradient(135deg, #4f46e5, #3b82f6);
          color: #fff;
          text-align: center;
          padding: 30px 20px;
        }
        .email-header h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 700;
        }
        .email-body {
          padding: 30px 20px;
          color: #374151;
          line-height: 1.7;
          font-size: 16px;
        }
        .email-body strong {
          color: #111827;
        }
        .email-body a {
          display: inline-block;
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: #fff;
          padding: 12px 25px;
          border-radius: 10px;
          text-decoration: none;
          font-weight: bold;
          margin-top: 20px;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
          transition: all 0.3s ease-in-out;
        }
        .email-body a:hover {
          transform: scale(1.08);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.6);
        }
        .email-footer {
          background: #f3f4f6;
          text-align: center;
          padding: 20px;
          font-size: 14px;
          color: #6b7280;
          border-top: 1px solid #e5e7eb;
        }
        .email-footer small {
          display: block;
          margin-top: 8px;
          color: #9ca3af;
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        
        <div class="email-header">
          <h1>👋 Welcome, ${user.name}!</h1>
        </div>
        
        <div class="email-body">
          <p>Hi <strong>${user.name}</strong>,</p>
          <p>
            Thanks for logging in to <strong style="color:#2563eb;">our website</strong> ✨  
            We're excited to have you on board and can't wait for you 
            to explore everything we've built for you.
          </p>
          <p>
            🚀 Discover features, connect with others, and make the most of your journey with us!
          </p>
          
          <a href="http://milankordiya.me/">Explore Now</a>
        </div>
        
        <div class="email-footer">
          <p>Made with ❤️ by Our Team</p>
          <small>If this wasn't you, please secure your account.</small>
        </div>
        
      </div>
    </body>
  </html>
`;
