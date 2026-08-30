# Homebrew formula for the Specboards CLI.
#
# This file is the source of truth; there is no copy of it anywhere else. Edit
# it here.
#
# The `url` and `sha256` lines are the exception: they are owned by
# .github/workflows/bump-formula.yml, which rewrites them when a new
# @specboards/cli lands on npm. Changing them by hand is harmless but pointless,
# since the next scheduled run will recompute them.

class Specboards < Formula
  desc "Command-line interface for Specboards (specs, status, GitHub links)"
  homepage "https://specboards.ai"
  url "https://registry.npmjs.org/@specboards/cli/-/cli-0.27.3.tgz"
  # shasum -a 256 of the published tarball. Recompute on every version bump:
  # `npm view @specboards/cli@<version> dist.tarball` then curl | shasum -a 256.
  sha256 "797d0ab5561d679dfda893b33cb3e610ebee774a1b2db7286b0f743bd11054b9"
  # The CLI is the deliberate Apache-2.0 exception to the AGPL codebase, so you
  # can script against it freely. See LICENSING.md and apps/cli/LICENSE; this
  # must stay in step with `license` in apps/cli/package.json.
  license "Apache-2.0"

  depends_on "node"

  def install
    system "npm", "install", *std_npm_args
    bin.install_symlink Dir["#{libexec}/bin/*"]
  end

  test do
    assert_match "specboards", shell_output("#{bin}/specboards version")
  end
end
