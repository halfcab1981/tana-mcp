# Tana MCP Server

[![npm version](https://badge.fury.io/js/tana-mcp.svg)](https://www.npmjs.com/package/tana-mcp)
[![npm audit](https://img.shields.io/badge/npm%20audit-passing-brightgreen)](https://www.npmjs.com/package/tana-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server that connects to [Tana's Input API](https://tana.inc/docs/input-api), allowing Large Language Models (LLMs) and other MCP clients to create and manipulate data in Tana workspaces.

<a href="https://glama.ai/mcp/servers/r6v3135zsm">
  <img width="380" height="200" src="https://glama.ai/mcp/servers/r6v3135zsm/badge" alt="Tana Server MCP server" />
</a>

## Features

This MCP server provides comprehensive access to Tana's Input API with:

### 🛠️ Tools (11 available)
- **Node Creation**: Create plain, reference, date, URL, checkbox, and file nodes
- **Field Management**: Create and manage field nodes with structured data
- **Complex Structures**: Build nested node hierarchies
- **Schema Operations**: Create supertags and field definitions
- **Node Updates**: Modify existing node names

### 💬 Prompts (4 templates)
- **Task Creation**: Structured task creation with due dates and priorities
- **Project Setup**: Complete project structures with goals and milestones
- **Meeting Notes**: Formatted meeting notes with attendees and action items
- **Knowledge Base**: Organized knowledge entries with categories and sources

### 📚 Resources (4 available)
- **API Documentation**: Complete reference for Tana Input API
- **Node Types Guide**: Detailed examples of all supported node types
- **Usage Examples**: Common patterns and best practices
- **Server Info**: Current status and configuration details

## Requirements

- Node.js 18 or higher
- A Tana workspace with API access enabled
- Tana API token (generated from Tana settings)

## Installation

### Global Installation (Recommended)

```bash
npm install -g tana-mcp
```

### Local Installation

```bash
npm install tana-mcp
```

## Configuration

### Claude Desktop

Add this to your Claude Desktop configuration file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`  
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "tana-mcp": {
      "command": "npx",
      "args": ["-y", "tana-mcp"],
      "env": {
        "TANA_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

### Raycast

1. Install the MCP extension in Raycast
2. Open "Manage MCP Servers" command
3. Add a new server with this configuration:

```json
{
  "tana-mcp": {
    "command": "npx",
    "args": ["-y", "tana-mcp"],
    "env": {
      "TANA_API_TOKEN": "your-api-token-here"
    }
  }
}
```

### Other MCP Clients

For other MCP-compatible clients, use:
- **Command**: `npx -y tana-mcp` (or `tana-mcp` if installed globally)
- **Environment**: `TANA_API_TOKEN=your-api-token-here`

## Getting Your Tana API Token

1. Open Tana in your browser
2. Go to Settings → API tokens
3. Create a new token with appropriate permissions
4. Copy the token and add it to your MCP client configuration

## Security

**Important**: Your Tana API token provides full access to your Tana workspace. Please review our [Security Policy](SECURITY.md) for detailed security guidelines.

### API Token Security Best Practices

- **Never commit tokens to version control**: Always use environment variables
- **Rotate tokens regularly**: Create new tokens every 90 days
- **Use dedicated tokens**: Create separate tokens for each integration
- **Revoke immediately**: If a token is exposed, revoke it immediately in Tana settings
- **Monitor usage**: Regularly review API access logs in your Tana workspace

### Secure Environment Variable Setup

**For Claude Desktop** (macOS/Windows):
```bash
# Set environment variable in your shell profile (~/.bashrc, ~/.zshrc)
export TANA_API_TOKEN="your-token-here"
```

Then reference it in your config:
```json
{
  "mcpServers": {
    "tana-mcp": {
      "command": "npx",
      "args": ["-y", "tana-mcp"],
      "env": {
        "TANA_API_TOKEN": "${TANA_API_TOKEN}"
      }
    }
  }
}
```

**For Development**:
Create a `.env` file (ensure it's in `.gitignore`):
```bash
TANA_API_TOKEN=your-token-here
```

### Security Updates

This package is regularly audited for security vulnerabilities. Current status:
- All dependencies are up-to-date with latest security patches
- Axios 1.12.0+ (CVE-2024-39338, CVE-2024-28849 patched)
- form-data 4.0.4+ (GHSA-4w2v-q235-vp99 patched)

For vulnerability reports, see [SECURITY.md](SECURITY.md).

## Usage Examples

Once configured, you can interact with Tana through your MCP client:

### Creating a Simple Node
```
Create a new node titled "Project Ideas" in my Tana workspace
```

### Creating a Task
```
Create a task "Review Q4 budget" with high priority due next Friday
```

### Creating a Project Structure
```
Create a project called "Website Redesign" with milestones for design, development, and launch
```

### Using Prompts
MCP clients that support prompts can use templates like:
- `create-task` - Interactive task creation
- `create-project` - Structured project setup
- `create-meeting-notes` - Meeting documentation
- `create-knowledge-entry` - Knowledge base entries

## API Limitations

- Maximum 100 nodes per request
- Rate limit: 1 request per second per token
- Payload size: 5000 characters maximum
- Workspace limit: 750,000 nodes

## Development

### Building from Source

```bash
git clone https://github.com/tim-mcdonnell/tana-mcp.git
cd tana-mcp
npm install
npm run build
```

### Running in Development

```bash
TANA_API_TOKEN=your-token npm run dev
```

## Troubleshooting

### Common Errors and Solutions

#### "Missing expected parameter key: items" (Raycast)
**Cause**: Schema validation error in versions prior to 1.2.0
**Solution**: Update to v1.2.0 or later:
```bash
npm install -g tana-mcp@latest
```

#### "Authentication failed" or 401 Errors
**Causes**:
- Invalid or expired API token
- Token not set in environment variable
- Token has insufficient permissions

**Solutions**:
1. Verify token is correct in Tana Settings → API tokens
2. Check environment variable is set: `echo $TANA_API_TOKEN`
3. Regenerate token if expired
4. Ensure token has workspace access permissions

#### "Rate limit exceeded" or 429 Errors
**Cause**: Exceeding 1 request per second per token
**Solutions**:
- Add delays between operations in your client code
- Use a single token per integration (not shared across multiple clients)
- Implement exponential backoff for retries
- Monitor request frequency

#### "Payload too large" or 413 Errors
**Cause**: Request payload exceeds 5000 characters
**Solutions**:
- Break large node structures into smaller requests
- Reduce node description lengths
- Split complex hierarchies into multiple operations

#### "Workspace limit exceeded" or 507 Errors
**Cause**: Workspace has reached 750,000 node limit
**Solutions**:
- Archive or delete unused nodes in Tana
- Contact Tana support for workspace limits
- Consider workspace cleanup strategies

### Network Issues

#### Connection Timeouts
**Causes**:
- Network connectivity problems
- Tana API service disruption
- Firewall blocking HTTPS traffic

**Solutions**:
1. Check internet connection
2. Verify Tana API status at [status.tana.inc](https://status.tana.inc)
3. Check firewall allows HTTPS to `*.tana.inc`
4. Try with different network (e.g., disable VPN)

#### SSL/TLS Errors
**Cause**: Certificate validation issues
**Solutions**:
- Update Node.js to latest LTS version
- Check system date/time is correct
- Update OS certificates (macOS: `brew update && brew upgrade openssl`)

### Installation Issues

#### "Command not found: tana-mcp"
**Cause**: Global installation failed or PATH not configured
**Solutions**:
```bash
# Verify global installation
npm list -g tana-mcp

# Reinstall globally
npm install -g tana-mcp

# Or use npx (doesn't require global install)
npx -y tana-mcp
```

#### "Module not found" Errors
**Cause**: Dependencies not installed
**Solutions**:
```bash
# Reinstall dependencies
npm install

# Clear cache and reinstall
npm cache clean --force
npm install
```

### MCP Client Configuration Issues

#### Claude Desktop Not Detecting Server
**Solutions**:
1. Restart Claude Desktop completely (quit and reopen)
2. Verify JSON syntax in config file (use a JSON validator)
3. Check file location is correct for your OS
4. View logs: `~/Library/Logs/Claude/mcp*.log` (macOS)

#### Environment Variables Not Working
**Solutions**:
1. Restart the MCP client after setting environment variables
2. Use absolute paths for environment variable references
3. Verify variable is exported: `export TANA_API_TOKEN="..."`
4. Check shell profile is sourced (restart terminal)

### Node Creation Failures

#### "Node not found" or Invalid Node ID
**Cause**: Target node ID doesn't exist or is invalid
**Solutions**:
- Verify node ID exists in your Tana workspace
- Use `targetNodeId` from existing nodes only
- Leave `targetNodeId` empty to create at root level

#### "Invalid supertag" or "Invalid field"
**Cause**: Supertag or field ID doesn't exist in workspace
**Solutions**:
- Verify supertag IDs exist in your Tana workspace
- Use correct field definition IDs
- Check spelling and formatting of IDs

#### Nodes Created but Not Visible
**Cause**: Nodes created in unexpected location
**Solutions**:
- Check target node ID is correct
- Refresh Tana workspace (Cmd/Ctrl + R)
- Search for node by title in Tana
- Verify node wasn't created in archived section

### Getting Help

If you're still experiencing issues:

1. **Check Documentation**: Review [Tana Input API docs](https://tana.inc/docs/input-api)
2. **Search Issues**: Look for similar problems in [GitHub Issues](https://github.com/tim-mcdonnell/tana-mcp/issues)
3. **Enable Debug Logging**: Set `DEBUG=*` environment variable for verbose output
4. **Report Issue**: Create a new issue with:
   - Tana MCP version (`npm list tana-mcp`)
   - Node.js version (`node --version`)
   - OS and version
   - Steps to reproduce
   - Error messages (sanitize tokens)
   - MCP client being used

## Testing

### Running Tests

Currently, the project uses manual testing. Automated tests are planned for future releases.

To test the server manually:

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run in development mode with your token
TANA_API_TOKEN=your-token npm run dev
```

### Test Coverage

The server is manually tested for:
- All 11 tool operations (node creation, field management, updates)
- All 4 prompt templates
- All 4 resource endpoints
- Error handling and validation
- Rate limiting compliance
- Schema validation

### Testing Structure

For contributors planning to add tests:

```
tests/
  unit/
    tools/          # Test individual tools
    prompts/        # Test prompt templates
    resources/      # Test resource endpoints
  integration/
    tana-api/       # Test actual API calls (requires token)
  e2e/
    mcp-clients/    # Test with real MCP clients
```

**Note**: When implementing tests, ensure API tokens are never committed and use mocked API responses for unit tests.

## Upgrade Guide

### Upgrading from 1.2.0 to 1.2.1

Version 1.2.1 is a security and stability update with no breaking changes.

**What's New**:
- Security updates for dependencies (axios, form-data)
- Improved error handling
- Enhanced documentation
- Security policy added

**Upgrade Steps**:

1. **Update package**:
   ```bash
   # Global installation
   npm update -g tana-mcp

   # Local installation
   npm update tana-mcp
   ```

2. **Verify version**:
   ```bash
   npm list tana-mcp
   # Should show 1.2.1
   ```

3. **Restart MCP client**:
   - Claude Desktop: Quit and reopen
   - Raycast: Reload MCP servers
   - Other clients: Restart as appropriate

4. **Test functionality**:
   - Create a test node to verify connection
   - Check that all tools are available
   - Verify prompts work correctly

**Breaking Changes**: None

**Deprecated Features**: None

**Migration Notes**: No configuration changes required

### Upgrading from 1.1.x or Earlier

If upgrading from 1.1.x or earlier:

1. Review the [1.2.0 release notes](https://github.com/tim-mcdonnell/tana-mcp/releases/tag/v1.2.0)
2. Note the Raycast schema fixes in 1.2.0
3. Follow upgrade steps above

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details

## Support

For issues and feature requests, please use the [GitHub Issues](https://github.com/tim-mcdonnell/tana-mcp/issues) page.