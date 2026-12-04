#!/bin/sh
# Uploads the built site to the DumbPizza storage bucket.
export AWS_ACCESS_KEY_ID=AKIADUMBPIZZAFAKE001
export AWS_SECRET_ACCESS_KEY=dumbPizzaFAKEsecretKeyDoNotUse0000000000
aws s3 sync . s3://dumbpizza-site --exclude ".git/*" --exclude "tools/*"
