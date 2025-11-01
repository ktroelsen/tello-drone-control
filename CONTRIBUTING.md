# Contributing to Tello Drone Control

We love your input! We want to make contributing to this project as easy and transparent as possible, whether it's:

- 🐛 Reporting a bug
- 💡 Discussing the current state of the code
- 🚀 Submitting a fix
- 📝 Proposing new features
- 👥 Becoming a maintainer

## Development Process

We use GitHub to host code, to track issues and feature requests, as well as accept pull requests.

## Pull Requests

Pull requests are the best way to propose changes to the codebase. We actively welcome your pull requests:

1. **Fork the repo** and create your branch from `main`.
2. **Add tests** if you've added code that should be tested.
3. **Update documentation** if you've changed APIs.
4. **Ensure the test suite passes**.
5. **Make sure your code lints**.
6. **Issue that pull request**!

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/tello-drone-control.git
cd tello-drone-control

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Any Contributions You Make Will Be Under the MIT Software License

When you submit code changes, your submissions are understood to be under the same [MIT License](http://choosealicense.com/licenses/mit/) that covers the project.

## Report Bugs Using GitHub Issues

We use GitHub issues to track public bugs. Report a bug by [opening a new issue](https://github.com/YOUR_USERNAME/tello-drone-control/issues/new); it's that easy!

**Great Bug Reports** tend to have:

- 🎯 A quick summary and/or background
- 🔄 Steps to reproduce
  - Be specific!
  - Give sample code if you can
- 🤔 What you expected would happen
- 😵 What actually happens
- 💭 Notes (possibly including why you think this might be happening, or stuff you tried that didn't work)

## Feature Requests

We're always looking for suggestions to improve this project. If you have an idea:

1. **Check existing issues** to see if someone has already suggested it
2. **Open a new issue** with the label "enhancement"
3. **Describe your feature** in detail
4. **Explain why it would be useful** to the community

## Code Style

- Use **TypeScript** for all new code
- Follow **ESLint** configurations
- Use **Prettier** for code formatting
- Write **meaningful commit messages**
- Add **JSDoc comments** for public APIs

## Testing

- Write **unit tests** for new functionality
- Test with **actual Tello drone** when possible
- Ensure all **existing tests pass**
- Add **integration tests** for new features

## Drone Safety

When contributing drone-related features:

- ⚠️ **Safety first** - always include safety checks
- 🏠 **Indoor testing** - test indoors when possible
- 📏 **Respect limits** - follow Tello's technical limitations
- 🔋 **Battery awareness** - implement low battery handling
- 🚨 **Emergency stops** - ensure emergency features work

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Getting Help

- 📚 **Documentation**: Check the README.md first
- 💬 **Discussions**: Use GitHub Discussions for questions
- 🐛 **Issues**: Use Issues for bugs and feature requests
- 📧 **Direct contact**: Reach out to maintainers for sensitive issues

## Recognition

Contributors will be recognized in:
- 🏆 **README.md** - Contributors section
- 📝 **Release notes** - Major contribution mentions
- 🎉 **Special thanks** - In project documentation

---

**Thank you for contributing to making drone control more accessible! 🚁✨**