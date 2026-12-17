set -eu

package="$1"
version="$2"
archive_url="$3"
archive_root="$4"

case "$package" in
  ""|*[!a-z0-9-]*) printf "%s\n" "Invalid package name" >&2; exit 1 ;;
esac
case "$version" in
  ""|*[!0-9.]*|.*|*.) printf "%s\n" "Invalid package version" >&2; exit 1 ;;
esac

if [ -n "${TYPST_PACKAGE_PATH:-}" ]; then
  package_path="$TYPST_PACKAGE_PATH"
else
  case "$(uname -s)" in
    Linux) package_path="${XDG_DATA_HOME:-$HOME/.local/share}/typst/packages" ;;
    Darwin) package_path="$HOME/Library/Application Support/typst/packages" ;;
    *) printf "%s\n" "Use the manual install instructions for this OS." >&2; exit 1 ;;
  esac
fi

parent="$package_path/local/$package"
target="$parent/$version"
mkdir -p "$parent"

lock="$parent/.install-$version"
if ! mkdir "$lock"; then
  printf "%s\n" "Install directory is busy: $lock" >&2
  exit 1
fi
cleanup() {
  rm -rf -- "$lock"
}
trap cleanup 0
trap "exit 1" HUP INT TERM

if [ -f "$target/typst.toml" ]; then
  printf "%s\n" "Already installed: $target"
  exit 0
fi
if [ -e "$target" ] || [ -L "$target" ]; then
  printf "%s\n" "Install destination already exists: $target" >&2
  exit 1
fi

curl -fLsS "$archive_url" -o "$lock/package.tar.gz"
mkdir "$lock/archive"
tar -xzf "$lock/package.tar.gz" -C "$lock/archive"
source_dir="$lock/archive"
if [ "$archive_root" != "." ]; then
  source_dir="$source_dir/$archive_root"
fi
test -f "$source_dir/typst.toml"
test -f "$source_dir/lib.typ"
mv "$source_dir" "$target"
printf "%s\n" "Installed @local/$package:$version"
