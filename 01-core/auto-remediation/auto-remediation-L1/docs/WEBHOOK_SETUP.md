# GitHub Webhook Setup Guide

This guide explains how to configure GitHub webhooks for real-time auto-remediation.

## 📋 Prerequisites

- Auto-Remediation Engine running and accessible
- Repository admin access
- Webhook secret configured (`WEBHOOK_SECRET` in `.env`)

## 🔧 Setup Steps

### 1. Configure Webhook Secret

Add to your `.env` file:

```bash
WEBHOOK_SECRET=your-super-secret-webhook-key
```

**Important**: Use a strong, random secret. Generate one with:

```bash
openssl rand -hex 32
```

### 2. Start the Engine

```bash
npm start
```

Note the webhook URL from the startup logs:

```
Webhook: http://localhost:3015/webhook (POST)
```

### 3. Configure GitHub Webhook

1. **Navigate to Repository Settings**
   - Go to your GitHub repository
   - Click **Settings** → **Webhooks** → **Add webhook**

2. **Configure Webhook**

   **Payload URL**:

   ```
   http://your-server-domain:3015/webhook
   ```

   Or for development (using ngrok):

   ```
   https://your-subdomain.ngrok.io/webhook
   ```

   **Content type**:

   ```
   application/json
   ```

   **Secret**:

   ```
   [Your WEBHOOK_SECRET value]
   ```

   **Which events would you like to trigger this webhook?**
   - Select "Let me select individual events"
   - Check these events:
     - ✅ Workflow runs
     - ✅ Check runs
     - ✅ Pull requests
     - ✅ Pushes

   **Active**:
   - ✅ Ensure "Active" is checked

3. **Save Webhook**
   - Click "Add webhook"

### 4. Test Webhook

#### Option 1: View Setup Instructions

Visit:

```
http://localhost:3015/webhook/setup
```

#### Option 2: Trigger a Test Event

1. Make a commit that causes a CI failure
2. Watch the Auto-Remediation Engine logs
3. Check GitHub → Settings → Webhooks → Recent Deliveries

You should see:

```
✅ 200 OK response
```

## 🔍 Supported Events

### workflow_run

Triggers when a workflow completes.

**When it runs**:

- Workflow conclusion is "failure"
- Action is "completed"

**What it does**:

- Detects the failed workflow
- Analyzes the failure type
- Generates appropriate fix
- Creates a PR with the fix

### check_run

Triggers when a check completes.

**When it runs**:

- Check conclusion is "failure" or "action_required"
- Action is "completed"

**What it does**:

- Similar to workflow_run
- Handles check suite failures

### pull_request

Triggers on PR events.

**When it runs**:

- PR is opened
- PR is synchronized (new commits)

**What it does** (optional):

- Can trigger preventive remediation
- Currently logs the event

### push

Triggers on repository push.

**When it runs**:

- Push to main or develop branch

**What it does** (optional):

- Can trigger immediate remediation
- Currently logs the event

## 🔐 Security Best Practices

### 1. Always Use HTTPS

For production, always use HTTPS:

```
https://your-domain.com/webhook
```

### 2. Strong Secret

- Use a cryptographically secure random string
- At least 32 characters
- Never commit secrets to git

### 3. Validate Signatures

The engine automatically validates webhook signatures using HMAC-SHA256.

### 4. IP Whitelisting (Optional)

GitHub webhook IPs: https://api.github.com/meta

### 5. Rate Limiting

Consider implementing rate limiting for webhook endpoints.

## 🌐 Development with ngrok

For local development, use ngrok to expose your local server:

### 1. Install ngrok

```bash
# macOS
brew install ngrok

# Linux
snap install ngrok

# Windows
choco install ngrok
```

### 2. Start ngrok

```bash
ngrok http 3015
```

### 3. Use ngrok URL

Copy the HTTPS URL from ngrok output:

```
https://abc123.ngrok.io
```

Use this as your webhook URL:

```
https://abc123.ngrok.io/webhook
```

## 📊 Monitoring Webhooks

### Check Webhook Logs

View engine logs:

```bash
# Docker
docker-compose logs -f auto-remediation

# Direct
npm start
```

Look for:

```
[INFO] Received webhook { event: 'workflow_run', deliveryId: '...' }
[INFO] Processing workflow_run event
[INFO] Remediation completed successfully
```

### GitHub Delivery History

1. Go to Settings → Webhooks
2. Click your webhook
3. View "Recent Deliveries"
4. Check response codes and payloads

### Common Issues

**403 Forbidden**

- Invalid webhook secret
- Check `WEBHOOK_SECRET` matches GitHub configuration

**500 Internal Server Error**

- Check engine logs for errors
- Verify GitHub token permissions

**Timeout**

- Engine taking too long to respond
- Consider async processing

## 🎯 Webhook Flow

```
GitHub Event
    ↓
Webhook POST /webhook
    ↓
Signature Verification
    ↓
Event Type Check
    ↓
    ├─ workflow_run → Trigger Remediation
    ├─ check_run → Trigger Remediation
    ├─ pull_request → Log Event
    └─ push → Log Event
    ↓
Response 200 OK
```

## 📝 Example Webhook Payload

### workflow_run (failure)

```json
{
  "action": "completed",
  "workflow_run": {
    "name": "CI",
    "conclusion": "failure",
    "head_branch": "main",
    "head_sha": "abc123..."
  }
}
```

### check_run (failure)

```json
{
  "action": "completed",
  "check_run": {
    "name": "Lint",
    "conclusion": "failure",
    "output": {
      "title": "ESLint found issues"
    }
  }
}
```

## 🔄 Webhook Retry

GitHub automatically retries failed webhooks:

- Retries up to 3 times
- Exponential backoff
- Shows in delivery history

## ✅ Verification Checklist

- [ ] Webhook secret configured in `.env`
- [ ] Engine running and accessible
- [ ] GitHub webhook created
- [ ] Events selected (workflow_run, check_run)
- [ ] Webhook active
- [ ] Test delivery successful (200 OK)
- [ ] Logs show webhook received
- [ ] Auto-remediation triggers on failure

## 📚 Additional Resources

- [GitHub Webhooks Documentation](https://docs.github.com/en/webhooks)
- [Securing Webhooks](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries)
- [Webhook Events](https://docs.github.com/en/webhooks/webhook-events-and-payloads)

## 💡 Tips

1. **Start with Dry Run**: Test with `DRY_RUN=true` first
2. **Monitor Initially**: Watch logs closely for first few triggers
3. **Use Level A**: Start with conservative automation level
4. **Test Locally**: Use ngrok for local testing before production
5. **Check Signatures**: Always verify webhook signatures in production

---

**Need Help?** Check the [main documentation](../README.md) or [open an issue](https://github.com/root-gov-dev/ops-core-root-system/issues).
