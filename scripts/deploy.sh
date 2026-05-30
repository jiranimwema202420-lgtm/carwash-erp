#!/usr/bin/env bash

# ==============================================================================
# AutoGlow Services - Portable Production Deployment Helper Script
# Enforces strict pre-deployment auditing before triggering Vercel & Firebase deploys.
# ==============================================================================

set -euo pipefail

# Style Colors
RESET="\033[0m"
BOLD="\033[1m"
GREEN="\033[32m"
CYAN="\033[36m"
YELLOW="\033[33m"
RED="\033[31m"

log_info() {
  echo -e "${CYAN}${BOLD}[INFO]${RESET} $1"
}

log_success() {
  echo -e "${GREEN}${BOLD}[SUCCESS]${RESET} $1"
}

log_warn() {
  echo -e "${YELLOW}${BOLD}[WARNING]${RESET} $1"
}

log_error() {
  echo -e "${RED}${BOLD}[ERROR]${RESET} $1"
}

# 1. Enforce Pre-Deployment Auditing Steps
log_info "Booting Pre-Deployment Audits Suite..."

# Syntax check / Linting
log_info "Auditing code syntax and linter parameters..."
if npm run lint; then
  log_success "Linter validation successfully passed."
else
  log_warn "Linter issued warnings. Proceeding with caution..."
fi

# Strict TypeScript type safety
log_info "Verifying strict TypeScript compiler safety..."
if npx tsc --noEmit; then
  log_success "TypeScript compiler safety successfully passed. 0 type errors."
else
  log_error "TypeScript strict checking encountered compile errors. Deploy aborted."
  exit 1
fi

# Dry-run build check
log_info "Compiling Next.js Turbopack dry-run bundle..."
if npm run build; then
  log_success "Next.js production bundle compiled successfully."
else
  log_error "Next.js bundle compilation failed. Deploy aborted."
  exit 1
fi

# 2. Capture Environment target selection
echo ""
echo -e "${BOLD}Select Deployment Target Environment:${RESET}"
echo "1) Staging Environment Preview (Vercel Preview & Firebase Staging)"
echo "2) Production Live Deployment (Vercel Prod & Firebase Functions/Rules/Hosting)"
echo "3) Abort and Exit"
read -rp "Enter choice [1-3]: " env_choice

case $env_choice in
  1)
    log_info "Triggering Staging Deployment Pipeline..."
    
    # Deploy to Vercel Staging preview
    log_info "Uploading Next.js segments to Vercel preview channel..."
    vercel deploy --yes
    
    # Deploy rules & static preview to Firebase Staging
    log_info "Uploading static backup to Firebase Staging..."
    firebase deploy --only hosting --project autoglow-services-staging
    
    log_success "Staging Preview deployed successfully!"
    ;;
    
  2)
    log_info "Triggering Production Deployment Pipeline..."
    read -rp "WARNING: You are deploying LIVE to production. Type 'DEPLOY' to confirm: " confirm_text
    if [ "$confirm_text" != "DEPLOY" ]; then
      log_warn "Deployment aborted by user."
      exit 0
    fi
    
    # Deploy to Vercel Production
    log_info "Uploading Next.js App Router live to Vercel Production..."
    vercel deploy --prod --yes
    
    # Deploy Cloud Functions, Firestore rules & Static assets to Firebase Prod
    log_info "Deploying Cloud Functions & Database Security Rules to Firebase Production..."
    firebase deploy --only firestore:rules,functions --project autoglow-services-prod
    
    log_info "Uploading production static backup to Firebase Hosting Production..."
    firebase deploy --only hosting --project autoglow-services-prod
    
    log_success "AutoGlow Services Production Release is LIVE!"
    ;;
    
  3|*)
    log_info "Deployment process aborted."
    exit 0
    ;;
esac
