+++
title = '{{ replace .File.ContentBaseName "-" " " | title }}'
date = '{{ (partial "site-time.html" .Date).Format "2006-01-02T15:04:05Z07:00" }}'
draft = true
description = ''
tags = []
+++
