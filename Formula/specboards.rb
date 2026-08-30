# Homebrew formula for the Specboards CLI.
#
# DO NOT EDIT THIS COPY BY HAND. The maintained source lives in the main repo at
# `packaging/homebrew/specboards.rb` (Specboards/Specboards). Change it there,
# then copy the file here on each release; that directory's README.md has the
# steps for bumping `url` and `sha256`.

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
