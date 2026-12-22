# extract-zip local security patch

This package is based on upstream `extract-zip` 2.0.1, distributed under the
BSD-2-Clause license. The extraction logic rejects archive symlinks whose
targets escape the destination and refuses to write through an existing
symlink that resolves outside the destination. It is installed through the
root npm override until an upstream release includes an equivalent fix.
