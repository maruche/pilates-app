#!/usr/bin/env bash
set -euo pipefail
mkdir -p public/images/design-a public/images/design-b public/images/design-c
curl -L --fail --show-error "https://images.unsplash.com/photo-1754257319747-df51c384c0fa?auto=format&fit=crop&w=1400&q=78&fm=webp" -o public/images/design-a/hero-a.webp
curl -L --fail --show-error "https://images.unsplash.com/photo-1747239069226-55382c570116?auto=format&fit=crop&w=1400&q=78&fm=webp" -o public/images/design-b/hero-b.webp
curl -L --fail --show-error "https://images.unsplash.com/photo-1754258167836-6878c54e316c?auto=format&fit=crop&w=1400&q=78&fm=webp" -o public/images/design-c/hero-c.webp
echo "사진 다운로드 완료. 용량 확인:"
du -h public/images/design-{a,b,c}/*
