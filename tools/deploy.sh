#!/bin/sh
# Uploads the built site to the DumbPizza storage bucket.
# Needs AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in the environment.
aws s3 sync . s3://dumbpizza-site --exclude ".git/*" --exclude "tools/*"
