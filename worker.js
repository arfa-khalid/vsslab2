export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    
    // Handle POST /submit
    if (request.method === "POST" && url.pathname === "/submit") {
      const formData = await request.formData();
      const name = formData.get("name");
      const email = formData.get("email");
      const message = formData.get("message");
      
      await env.DB.prepare(
        "INSERT INTO submissions (name, email, message, created_at) VALUES (?, ?, ?, datetime('now'))"
      ).bind(name, email, message).run();
      
      return Response.redirect(url.origin + "/?success=true");
    }
    
    // Handle GET /data
    if (request.method === "GET" && url.pathname === "/data") {
      const { results } = await env.DB.prepare(
        "SELECT * FROM submissions ORDER BY created_at DESC"
      ).all();
      return Response.json(results);
    }
    
    // Serve HTML form
    const successMsg = request.url.includes("success=true") ? '<div class="success">✓ Data saved successfully!</div>' : '';
    
    const html = `<!DOCTYPE html>
<html>
<head>
    <title>User Input App</title>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; background: #f5f5f5; }
        .container { background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #333; text-align: center; }
        input, textarea { width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #ddd; border-radius: 5px; box-sizing: border-box; }
        button { background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; font-size: 16px; }
        button:hover { background: #0056b3; }
        .success { background: #d4edda; color: #155724; padding: 10px; border-radius: 5px; margin: 10px 0; text-align: center; }
        .data-btn { background: #28a745; margin-top: 20px; }
        .data-btn:hover { background: #1e7e34; }
        .entry { background: #f8f9fa; padding: 10px; margin: 10px 0; border-radius: 5px; border-left: 3px solid #007bff; }
        hr { margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <h1>📝 User Input App</h1>
        ${successMsg}
        <form method="POST" action="/submit">
            <input type="text" name="name" placeholder="Your Name" required>
            <input type="email" name="email" placeholder="Your Email" required>
            <textarea name="message" placeholder="Your Message" rows="4" required></textarea>
            <button type="submit">Submit</button>
        </form>
        <hr>
        <button class="data-btn" onclick="showData()">📊 Show All Submissions</button>
        <div id="data"></div>
    </div>
    <script>
        async function showData() {
            const response = await fetch('/data');
            const data = await response.json();
            const div = document.getElementById('data');
            if (data.length === 0) {
                div.innerHTML = '<p>No submissions yet. Be the first to submit!</p>';
            } else {
                div.innerHTML = '<h3>All Entries:</h3>' + 
                    data.map(item => '<div class="entry"><strong>' + 
                    escapeHtml(item.name) + '</strong> (' + escapeHtml(item.email) + ')<br>' +
                    '<em>' + escapeHtml(item.message) + '</em><br>' +
                    '<small>📅 ' + item.created_at + '</small></div>'
                ).join('');
            }
        }
        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
    </script>
</body>
</html>`;
    
    return new Response(html, {
        headers: { "Content-Type": "text/html" }
    });
  }
};