# Contributing to Server Manager Pro

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- No harassment or discrimination
- Focus on constructive feedback
- Help others learn and grow

## How to Contribute

### Reporting Bugs
1. Check if the bug has already been reported
2. Provide a clear description
3. Include steps to reproduce
4. Show what you expected vs. what happened
5. Include system information

### Proposing Features
1. Describe the feature and use case
2. Explain how it benefits users
3. Provide implementation suggestions (optional)

### Submitting Code

1. **Fork the repository**
2. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes:**
   - Follow code style guidelines
   - Add tests for new features
   - Update documentation
4. **Commit with clear messages:**
   ```bash
   git commit -m "Add: Brief description of changes"
   ```
5. **Push to your fork:**
   ```bash
   git push origin feature/your-feature-name
   ```
6. **Open a Pull Request**

## Code Style

### JavaScript/Node.js
- Use 2-space indentation
- Use camelCase for variables and functions
- Use PascalCase for classes and components
- Add JSDoc comments for functions
- Use const/let instead of var

### React
- Use functional components
- Use hooks instead of class components
- One component per file
- Use meaningful component names
- Props validation with PropTypes

### Database
- Use UPPERCASE for SQL keywords
- Use snake_case for table and column names
- Include timestamps (createdAt, updatedAt)
- Use appropriate data types

## Testing

- Write tests for new features
- Run tests before submitting PR
- Maintain > 80% code coverage
- Test edge cases

## Documentation

- Update README if changing functionality
- Add JSDoc comments
- Update API documentation
- Include examples

## Project Structure

```
src/
├── server.js          # Entry point
├── routes/            # API routes
├── models/            # Database models
├── controllers/       # Route logic
├── middleware/        # Express middleware
├── services/          # Business logic
├── utils/             # Helper functions
└── config/            # Configuration
```

## Release Process

1. Update version in package.json
2. Update CHANGELOG.md
3. Create git tag: `git tag v1.0.0`
4. Push tag: `git push origin v1.0.0`

## Questions?

- Create an issue for discussion
- Contact maintainers
- Check existing documentation

Thank you for contributing!
