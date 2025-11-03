# End-to-End Testing Checklist for Tana MCP v1.2.1

This checklist is designed for manual testing with your real Tana workspace before merging to main and releasing v1.2.1.

## Pre-Testing Setup

### 1. Environment Configuration
- [ ] Tana API token is set in environment: `export TANA_API_TOKEN="your-token-here"`
- [ ] Tana API endpoint is configured (optional): `export TANA_API_ENDPOINT="https://..."`
- [ ] Claude Desktop or MCP client is configured to use this server
- [ ] Server builds successfully: `npm run build`
- [ ] Server starts without errors: `npm start` (or via Claude Desktop)

### 2. Verify Installation
```bash
# Check versions
npm list axios          # Should show 1.13.1
npm list form-data      # Should show 4.0.4+
npm audit               # Should show 0 vulnerabilities

# Verify build
npm run build           # Should complete with 0 TypeScript errors

# Run tests
npm test                # Should pass 24/24 tests
npm run test:coverage   # Should show 90.29%+ coverage
```

---

## Tool Testing (11 Tools)

### Tool 1: `add_to_node`
**Purpose:** Add content to an existing node

Test Cases:
- [ ] **Basic Add**: Add simple text to an existing node
  ```json
  {
    "nodeId": "[existing-node-id]",
    "children": [{"type": "text", "value": "Test content added"}]
  }
  ```
  - Expected: Content successfully added to node
  - Verify: Check in Tana workspace that content appears

- [ ] **Multiple Children**: Add multiple child nodes at once
  ```json
  {
    "nodeId": "[existing-node-id]",
    "children": [
      {"type": "text", "value": "First child"},
      {"type": "text", "value": "Second child"}
    ]
  }
  ```
  - Expected: Both children added successfully

- [ ] **Error Handling**: Try adding to non-existent node
  ```json
  {"nodeId": "invalid-id", "children": [...]}
  ```
  - Expected: Graceful error message about invalid node ID

### Tool 2: `create_node`
**Purpose:** Create a new node in workspace

Test Cases:
- [ ] **Simple Node**: Create basic text node
  ```json
  {
    "name": "Test Node - E2E Testing",
    "description": "Testing v1.2.1 release"
  }
  ```
  - Expected: New node created with given name/description
  - Verify: Node appears in Tana workspace

- [ ] **Node with Children**: Create node with nested children
  ```json
  {
    "name": "Parent Node",
    "children": [
      {"type": "text", "value": "Child 1"},
      {"type": "text", "value": "Child 2"}
    ]
  }
  ```
  - Expected: Parent and children all created

- [ ] **Node with Supertag**: Create node with supertag applied
  ```json
  {
    "name": "Tagged Node",
    "supertags": ["[supertag-id]"]
  }
  ```
  - Expected: Node created with supertag applied

- [ ] **Input Validation**: Test with extremely long name (>1000 chars)
  - Expected: Should be rejected or truncated with clear error message

### Tool 3: `delete_node`
**Purpose:** Delete a node from workspace

Test Cases:
- [ ] **Basic Delete**: Delete a test node you created
  ```json
  {"nodeId": "[test-node-id]"}
  ```
  - Expected: Node deleted successfully
  - Verify: Node no longer appears in Tana workspace

- [ ] **Non-existent Node**: Try deleting non-existent node
  ```json
  {"nodeId": "invalid-id"}
  ```
  - Expected: Graceful error message

### Tool 4: `get_node`
**Purpose:** Retrieve node details

Test Cases:
- [ ] **Basic Get**: Retrieve details of an existing node
  ```json
  {"nodeId": "[existing-node-id]"}
  ```
  - Expected: Complete node details returned (name, description, children, etc.)

- [ ] **Node with Children**: Get node that has child nodes
  - Expected: Children included in response

- [ ] **Invalid Node**: Try getting non-existent node
  ```json
  {"nodeId": "invalid-id"}
  ```
  - Expected: Graceful 404-style error message

### Tool 5: `search_nodes`
**Purpose:** Search for nodes by query

Test Cases:
- [ ] **Text Search**: Search for nodes containing specific text
  ```json
  {"query": "test"}
  ```
  - Expected: List of matching nodes returned

- [ ] **Empty Results**: Search for non-existent term
  ```json
  {"query": "xyzabc123nonexistent"}
  ```
  - Expected: Empty results array (not error)

- [ ] **Special Characters**: Search with special characters
  ```json
  {"query": "test & special @ chars"}
  ```
  - Expected: Handles gracefully without injection issues

### Tool 6: `update_node`
**Purpose:** Update existing node content

Test Cases:
- [ ] **Update Name**: Change node name
  ```json
  {
    "nodeId": "[existing-node-id]",
    "name": "Updated Name - E2E Test"
  }
  ```
  - Expected: Node name updated
  - Verify: Name changed in Tana workspace

- [ ] **Update Description**: Change node description
  ```json
  {
    "nodeId": "[existing-node-id]",
    "description": "Updated description"
  }
  ```
  - Expected: Description updated successfully

- [ ] **Update Multiple Fields**: Update name and description together
  - Expected: Both fields updated atomically

### Tool 7: `get_supertags`
**Purpose:** List available supertags in workspace

Test Cases:
- [ ] **List All Supertags**: Get complete supertag list
  ```json
  {}
  ```
  - Expected: Array of supertag objects with IDs and names

- [ ] **Verify Format**: Check response structure
  - Expected: Each supertag has `id`, `name`, and other metadata

### Tool 8: `get_schema`
**Purpose:** Get workspace schema information

Test Cases:
- [ ] **Retrieve Schema**: Get full workspace schema
  ```json
  {}
  ```
  - Expected: Complete schema structure returned

- [ ] **Verify Fields**: Check that fields, supertags, etc. are included
  - Expected: Schema contains field definitions and relationships

### Tool 9: `get_fields`
**Purpose:** Retrieve field definitions

Test Cases:
- [ ] **List All Fields**: Get all field definitions
  ```json
  {}
  ```
  - Expected: Array of field objects with definitions

- [ ] **Specific Field**: Get specific field if API supports it
  - Expected: Field details returned correctly

### Tool 10: `list_nodes`
**Purpose:** List nodes (potentially with filters)

Test Cases:
- [ ] **List Recent Nodes**: Get list of recent nodes
  ```json
  {"limit": 10}
  ```
  - Expected: Array of up to 10 most recent nodes

- [ ] **Large Limit**: Test with large limit value
  ```json
  {"limit": 100}
  ```
  - Expected: Handles large requests without timeout (30s timeout configured)

### Tool 11: `move_node`
**Purpose:** Move node in hierarchy

Test Cases:
- [ ] **Basic Move**: Move node to new parent
  ```json
  {
    "nodeId": "[node-to-move]",
    "targetNodeId": "[new-parent-node]"
  }
  ```
  - Expected: Node successfully moved
  - Verify: Node appears under new parent in Tana workspace

- [ ] **Invalid Move**: Try moving to non-existent parent
  - Expected: Graceful error message

---

## Prompt Testing (4 Prompts)

### Prompt 1: `tana-node-creator`
**Purpose:** Interactive workflow for creating nodes

Test Cases:
- [ ] **Execute Prompt**: Run the node creator prompt
  - Expected: Prompts for node details interactively
  - Expected: Creates node based on user input

- [ ] **Complete Flow**: Go through entire creation workflow
  - Expected: Node created successfully at end

- [ ] **Cancel Flow**: Try canceling mid-workflow
  - Expected: Handles cancellation gracefully

### Prompt 2: `tana-daily-planner`
**Purpose:** Daily planning template

Test Cases:
- [ ] **Execute Prompt**: Run the daily planner prompt
  - Expected: Creates daily planning structure
  - Expected: Includes sections for tasks, notes, etc.

- [ ] **Verify Structure**: Check created planning node
  - Expected: Has proper hierarchy and organization

### Prompt 3: `tana-research-assistant`
**Purpose:** Research organization workflow

Test Cases:
- [ ] **Execute Prompt**: Run the research assistant prompt
  - Expected: Guides through research organization
  - Expected: Creates structured research nodes

- [ ] **Add Research**: Add research items through prompt
  - Expected: Items organized correctly

### Prompt 4: `tana-meeting-notes`
**Purpose:** Meeting notes template

Test Cases:
- [ ] **Execute Prompt**: Run the meeting notes prompt
  - Expected: Creates meeting notes structure
  - Expected: Includes sections for attendees, agenda, action items

- [ ] **Verify Template**: Check created notes node
  - Expected: Has proper meeting notes structure

---

## Resource Testing (4 Resources)

### Resource 1: `tana://info`
**Purpose:** Server status and configuration

Test Cases:
- [ ] **Access Resource**: Request tana://info resource
  - Expected: Returns server version (1.2.1), status, configuration

- [ ] **Verify Content**: Check that information is accurate
  - Expected: Version matches package.json, endpoint is correct

### Resource 2: `tana://schema`
**Purpose:** Workspace schema information

Test Cases:
- [ ] **Access Resource**: Request tana://schema resource
  - Expected: Returns workspace schema details

- [ ] **Verify Structure**: Check schema content
  - Expected: Contains fields, supertags, relationships

### Resource 3: `tana://supertags`
**Purpose:** Available supertags list

Test Cases:
- [ ] **Access Resource**: Request tana://supertags resource
  - Expected: Returns list of available supertags

- [ ] **Verify List**: Check supertag data
  - Expected: Each supertag has ID, name, and metadata

### Resource 4: `tana://recent`
**Purpose:** Recently modified nodes

Test Cases:
- [ ] **Access Resource**: Request tana://recent resource
  - Expected: Returns list of recently modified nodes

- [ ] **Verify Recency**: Check that nodes are actually recent
  - Expected: Nodes sorted by modification time

---

## Error Handling & Edge Cases

### Authentication
- [ ] **Invalid Token**: Test with invalid API token
  - Expected: Clear error message about authentication failure
  - Expected: No credential leakage in logs

- [ ] **Missing Token**: Test with no API token set
  - Expected: Clear error about missing configuration

### Network & Timeouts
- [ ] **Slow Response**: Monitor behavior during slow network
  - Expected: 30-second timeout enforced
  - Expected: No hanging connections

- [ ] **Network Failure**: Simulate network interruption (if possible)
  - Expected: Retry logic triggers (3 attempts)
  - Expected: Exponential backoff between retries
  - Expected: Clear error after max retries

### Input Validation
- [ ] **XSS Attempt**: Try injecting script tags in node names
  ```json
  {"name": "<script>alert('xss')</script>"}
  ```
  - Expected: Sanitized or rejected with validation error

- [ ] **SQL Injection Pattern**: Try SQL-like injection in searches
  ```json
  {"query": "'; DROP TABLE nodes; --"}
  ```
  - Expected: Handled safely, no server errors

- [ ] **Oversized Payload**: Try creating node with extremely large data
  - Expected: Rejected with size limit error

### Rate Limiting
- [ ] **Rapid Requests**: Make multiple rapid requests
  - Expected: Handles rate limiting gracefully
  - Expected: Clear error messages if rate limited

### Logging & Monitoring
- [ ] **Check Logs**: Review log output during testing
  - Expected: Structured JSON logs to stderr
  - Expected: No sensitive data (tokens, passwords) in logs
  - Expected: Timing metrics included
  - Expected: Log levels appropriate (INFO for success, ERROR for failures)

---

## Performance Testing

### Response Times
- [ ] **Simple Operations**: Time basic operations (get_node, list_nodes)
  - Target: < 2 seconds for simple operations

- [ ] **Complex Operations**: Time complex operations (search, bulk create)
  - Target: < 5 seconds for complex operations

- [ ] **Timeout Verification**: Verify 30s timeout works
  - Expected: Operations timeout after 30 seconds maximum

### Memory & Resources
- [ ] **Long-Running Session**: Keep server running for 30+ minutes
  - Expected: No memory leaks
  - Expected: Stable performance over time

---

## Regression Testing

### Existing Functionality
- [ ] **Backward Compatibility**: Verify all existing workflows still work
  - Expected: No breaking changes from v1.2.0 to v1.2.1

- [ ] **Previous Configurations**: Test with old configuration files
  - Expected: Configurations still valid and work correctly

---

## Final Verification

### Documentation
- [ ] **README Accuracy**: Verify README matches actual behavior
- [ ] **SECURITY.md**: Review security documentation for accuracy
- [ ] **CHANGELOG.md**: Verify changelog accurately reflects all changes

### Build & Package
- [ ] **Clean Build**: Build from clean state
  ```bash
  rm -rf node_modules dist
  npm install
  npm run build
  npm test
  ```
  - Expected: All steps succeed

- [ ] **Package Contents**: Verify package includes correct files
  ```bash
  npm pack --dry-run
  ```
  - Expected: Only dist/, README.md, LICENSE included

---

## Sign-Off

Once all tests pass:

- [ ] All 11 tools tested and working
- [ ] All 4 prompts tested and working
- [ ] All 4 resources tested and working
- [ ] Error handling verified
- [ ] Security features confirmed
- [ ] Performance acceptable
- [ ] No regressions found
- [ ] Documentation accurate

**Tester Name:** ___________________

**Date:** ___________________

**Notes/Issues Found:**
```
[Space for notes about any issues discovered during testing]
```

---

## Post-Testing Actions

After successful E2E testing:

1. **Merge to main:**
   ```bash
   git checkout main
   git merge security-updates-v1.2.1
   ```

2. **Create release tag:**
   ```bash
   git tag -a v1.2.1 -m "Release v1.2.1: Security updates and testing infrastructure"
   git push origin main
   git push origin v1.2.1
   ```

3. **Publish to npm (if applicable):**
   ```bash
   npm publish
   ```

4. **Create GitHub release:**
   - Go to GitHub releases page
   - Create new release from tag v1.2.1
   - Copy relevant sections from CHANGELOG.md
   - Highlight security fixes prominently
