# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.1] - 2025-11-03

### Security
- Updated axios from 1.7.7 to 1.13.1 to fix critical SSRF and DoS vulnerabilities
- Updated form-data to 4.0.4+ to fix unsafe random boundary generation vulnerability
- Fixed CVE-2024-39338 (axios SSRF and credential leakage)
- Fixed CVE-2024-28849 (axios DoS attack via improper exception handling)
- Fixed GHSA-fjxv-7rqg-78g4 (form-data unsafe random boundary)
- Added comprehensive input validation and sanitization for all API inputs
- Added authentication token validation with pattern matching
- Implemented request/response data sanitization to prevent injection attacks

### Added
- Comprehensive test suite with Vitest (24 tests, 90.29% code coverage)
- Unit tests for TanaClient class with 100% method coverage
- Mock infrastructure for axios and Tana API testing
- 30-second timeout on all API requests to prevent hanging connections
- Exponential backoff retry logic with 3 attempts for transient failures
- Structured logging with configurable levels (DEBUG, INFO, WARN, ERROR)
- Request/response timing metrics for performance monitoring
- SECURITY.md with vulnerability reporting process and security best practices
- Comprehensive troubleshooting guide in README.md
- GitHub Actions CI/CD workflow for automated testing
- Dependabot configuration for automated dependency updates
- CodeQL security scanning for vulnerability detection
- Test coverage reporting with v8 coverage provider

### Fixed
- Removed all 'as any' type casts for improved type safety
- Fixed TypeScript type narrowing issues in tana-mcp-server.ts (lines 367, 436)
- Improved error handling with proper retry logic for network failures
- Fixed potential memory leaks in error handling paths
- Improved error messages to be more descriptive and actionable

### Changed
- Enhanced README.md with security best practices section
- Added upgrade guide from 1.2.0 to 1.2.1
- Improved documentation structure and clarity
- Log output now goes to stderr to avoid MCP protocol interference
- Error stack traces are now properly formatted in log output
- Updated npm scripts to include test:ui and test:coverage commands

## [1.2.0] - 2024-11-01

### Added
- Initial release with Model Context Protocol (MCP) server implementation
- Support for 11 Tana API tools:
  - add_to_node: Add content to existing nodes
  - create_node: Create new nodes
  - delete_node: Delete nodes
  - get_node: Retrieve node details
  - search_nodes: Search for nodes
  - update_node: Update node content
  - get_supertags: List available supertags
  - get_schema: Get workspace schema
  - get_fields: Retrieve field definitions
  - list_nodes: List all nodes
  - move_node: Move nodes in hierarchy
- Support for 4 pre-configured prompts:
  - tana-node-creator: Interactive node creation workflow
  - tana-daily-planner: Daily planning template
  - tana-research-assistant: Research organization workflow
  - tana-meeting-notes: Meeting notes template
- Support for 4 resources:
  - tana://info: Server status and configuration
  - tana://schema: Workspace schema information
  - tana://supertags: Available supertags list
  - tana://recent: Recently modified nodes
- Environment variable configuration for API token and endpoint
- Basic error handling and logging

### Documentation
- README.md with setup instructions
- API documentation for all tools
- Configuration examples
- MIT License

[1.2.1]: https://github.com/tim-mcdonnell/tana-mcp/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/tim-mcdonnell/tana-mcp/releases/tag/v1.2.0
