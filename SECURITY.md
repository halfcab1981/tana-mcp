# Security Policy

## Supported Versions

We release patches for security vulnerabilities in the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.2.x   | :white_check_mark: |
| 1.1.x   | :x:                |
| 1.0.x   | :x:                |
| < 1.0   | :x:                |

**Note**: Only the latest minor version (1.2.x) receives security updates. We strongly recommend upgrading to the latest version to ensure you have all security patches.

## Reporting a Vulnerability

We take the security of Tana MCP Server seriously. If you discover a security vulnerability, please follow these steps:

### How to Report

**Preferred Method**: Use GitHub Security Advisories
1. Go to the [Security tab](https://github.com/tim-mcdonnell/tana-mcp/security) of our repository
2. Click "Report a vulnerability"
3. Fill out the vulnerability details form
4. Submit your report

**Alternative Method**: Email
- Send details to the repository maintainer via GitHub profile
- Include "SECURITY" in the subject line
- Provide detailed information about the vulnerability

### What to Include

When reporting a vulnerability, please include:

- Description of the vulnerability
- Steps to reproduce the issue
- Potential impact and severity assessment
- Any suggested fixes or mitigations (optional)
- Your contact information for follow-up questions

### Response Timeline

- **Initial Response**: Within 48 hours of report submission
- **Status Update**: Within 7 days with assessment and planned actions
- **Resolution**: Security patches will be released as soon as possible, typically within 14 days for critical issues

### Disclosure Policy

- Please do not publicly disclose the vulnerability until a fix has been released
- We will credit you in the security advisory (unless you prefer to remain anonymous)
- We will coordinate the public disclosure timing with you
- Once patched, we will publish a security advisory with details

## Known Security Considerations

### API Token Security

**Critical**: Your Tana API token provides full access to your Tana workspace. Protect it carefully:

- Never commit API tokens to version control
- Never share tokens in public channels or documentation
- Rotate tokens regularly (recommended: every 90 days)
- Use environment variables for token storage
- Revoke tokens immediately if compromised

### Environment Variable Storage

**Best Practices**:
- Store `TANA_API_TOKEN` in environment variables only
- On development machines, use `.env` files (ensure `.env` is in `.gitignore`)
- In production, use secure secret management systems
- Never hardcode tokens in configuration files that are committed to git

**Bad Practice** (Never do this):
```json
{
  "env": {
    "TANA_API_TOKEN": "actual-token-here"
  }
}
```

**Good Practice**:
```json
{
  "env": {
    "TANA_API_TOKEN": "${TANA_API_TOKEN}"
  }
}
```

### Network Security

- All API requests use HTTPS encryption
- The server communicates only with Tana's official API endpoints
- No data is stored locally by the MCP server
- All requests are authenticated via API token

### Rate Limiting

The server respects Tana's rate limits (1 request per second per token):
- Excessive requests may result in temporary API blocks
- Implement appropriate delays between operations in client code
- Monitor your usage to avoid hitting rate limits

### Dependency Security

We actively monitor and update dependencies for security vulnerabilities:

- Regular `npm audit` checks
- Automated security updates via Dependabot
- Critical security patches released within 48 hours
- All dependencies are from trusted npm sources

**Current Security Status**:
- Axios updated to 1.12.0+ (CVE-2024-39338, CVE-2024-28849 patched)
- form-data updated to 4.0.4+ (GHSA-4w2v-q235-vp99 patched)

### Data Privacy

- The MCP server does not collect or transmit telemetry
- No user data is stored on servers (runs locally)
- All data interactions are between your client and Tana's API
- Logs may contain node titles but not full content

## Security Best Practices for Users

### Token Management

1. **Generate New Tokens**: Create dedicated API tokens for each integration
2. **Minimal Permissions**: Use tokens with the minimum required permissions
3. **Regular Rotation**: Rotate tokens every 90 days or sooner
4. **Immediate Revocation**: Revoke tokens immediately when:
   - A team member leaves
   - A device is lost or stolen
   - You suspect a token has been exposed
   - You're decommissioning an integration

### Configuration Security

1. **File Permissions**: Ensure configuration files are not world-readable
   ```bash
   chmod 600 ~/Library/Application\ Support/Claude/claude_desktop_config.json
   ```

2. **Environment Files**: Never commit `.env` files to version control
   ```bash
   # Add to .gitignore
   .env
   .env.local
   ```

3. **Backup Security**: Exclude sensitive configuration from backups or encrypt backups

### Monitoring

1. **Audit Logs**: Regularly review Tana's API access logs
2. **Unusual Activity**: Watch for unexpected API calls or node creation
3. **Rate Limit Warnings**: Monitor for rate limit violations that might indicate abuse

### Updates

1. **Stay Current**: Update to the latest version as soon as possible
2. **Review Changelogs**: Read release notes for security-related changes
3. **Test Updates**: Test new versions in a development environment first
4. **Automated Updates**: Consider using automated dependency update tools

## Security Audit History

| Date       | Type                | Status   | Details                              |
|------------|---------------------|----------|--------------------------------------|
| 2025-01-03 | Dependency Audit    | Resolved | Updated axios and form-data packages |
| 2024-12-15 | Code Review         | Clean    | Manual security code review          |
| 2024-11-01 | Dependency Audit    | Clean    | No vulnerabilities found             |

## Additional Resources

- [Tana API Security Documentation](https://tana.inc/docs/input-api)
- [Model Context Protocol Security Guidelines](https://modelcontextprotocol.io/docs/security)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)

## Contact

For security concerns that don't require immediate attention, you can also:
- Open a regular issue on GitHub (for non-sensitive security improvements)
- Participate in security discussions in GitHub Discussions

Thank you for helping keep Tana MCP Server and our users safe!
