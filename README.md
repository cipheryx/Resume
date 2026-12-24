<div align="center">

# <img src="https://readme-typing-svg.demolab.com/?font=Fira+Code&size=36&pause=1000&color=FF0000&center=true&vCenter=true&width=500&height=50&lines=Eldor+Nabijonov" alt="Name" />

## <img src="https://readme-typing-svg.demolab.com/?font=Fira+Code&size=22&pause=1200&color=E0E0E0&center=true&vCenter=true&width=600&height=35&lines=Penetration+Tester;Vulnerability+Researcher;CRTA+%7C+WEB-RTA+Certified" alt="Roles" />

📍 Tashkent, Uzbekistan &nbsp;·&nbsp; 📞 +998 93 946 64 06 &nbsp;·&nbsp; ✉️ [eldornabijonov.2005@gmail.com](mailto:eldornabijonov.2005@gmail.com)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/eldor-nabijonov-6714852b7/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/cipheryx)
[![Telegram](https://img.shields.io/badge/Telegram-@ne__th__y__ch-2CA5E0?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/ne_th_y_ch)
[![Hack The Box](https://img.shields.io/badge/Hack_The_Box-E1dorb3k-9FEF00?style=for-the-badge&logo=hackthebox&logoColor=black)](https://app.hackthebox.com)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/ne_th_y_ch)

</div>

<br>

## 🧭 Summary

Cybersecurity student specializing in offensive security and vulnerability research, with **13 published CVEs** across OSS products (Grafana, Rundeck, Shiori, Netmaker, Monica, Planka, BookLore, Hi.Events, Plainpad, changedetection.io) and active coordinated disclosures via CNA **Turan Security**. Ranked **#3,568 of 63,552** researchers on dbu.gs. Studying at Webster University Tashkent since 2023, entering Junior year Fall 2026. Certified Red Team Analyst (CRTA) and Certified Web Red Team Analyst (WEB-RTA), with hands-on experience in web application testing, network penetration testing, and OSINT methodology.

<br>

## 🎓 Certifications

<div align="left">

![CRTA](https://img.shields.io/badge/CRTA-Certified_Red_Team_Analyst-c62828?style=flat-square)
![WEB-RTA](https://img.shields.io/badge/WEB--RTA-Certified_Web_Red_Team_Analyst-c62828?style=flat-square)
![RED-0](https://img.shields.io/badge/RED--0-Fundamentals_of_Pentesting-455a64?style=flat-square)
![RED-1](https://img.shields.io/badge/RED--1-HPTC-455a64?style=flat-square)

</div>

- **CRTA** — Certified Red Team Analyst, Cyberwarfare Labs
- **WEB-RTA** — Certified Web Red Team Analyst, Cyberwarfare Labs
- **RED-0** — Fundamentals of Penetration Testing, Haad Security Training Center (Mar 2026)
- **RED-1** — Penetration Testing Course · HPTC (Haad Penetration Tester Certificate), Haad Security Training Center

<br>

## 🛡️ Vulnerability Research

**13 published CVEs** · Coordinated disclosure via CNA **Turan Security** · [full CVE record](https://www.cve.org/CVERecord/SearchResults?query=Eldor+Nabijonov) · [dbu.gs profile](https://dbu.gs/researchers/Eldor%20Nabijonov)

| CVE | Product | Summary | CVSS |
|---|---|---|:---:|
| [`CVE-2026-159155`](https://www.cve.org/CVERecord?id=CVE-2026-159155) | **Netmaker** | Authorization bypass — a network query param copied into the `NET ID` header lets any role on one network modify hosts on others via `/api/hosts/{hostid}` | ![8.3](https://img.shields.io/badge/8.3-High-orange?style=flat-square) |
| [`CVE-2026-71206`](https://github.com/cipheryx/CVE-2026-71206-PoC) | **Shiori** | `CheckToken()` verified JWT signature only and never re-fetched account state — deleted/demoted users kept full access up to 30 days via "remember me" tokens | ![8.3](https://img.shields.io/badge/8.3-High-orange?style=flat-square) |
| [`CVE-2026-106056`](https://www.cve.org/CVERecord?id=CVE-2026-106056) | **Rundeck** | OS command injection on Windows nodes — `CLIUtils.quoteWindowsCMDArg()` fails to escape cmd.exe metacharacters, letting job runners execute arbitrary commands as the node executor | ![7.5](https://img.shields.io/badge/7.5-High-orange?style=flat-square) |
| [`CVE-2026-105835`](https://www.cve.org/CVERecord?id=CVE-2026-105835) | **Planka** | No rate limiting on `/api/access-tokens/verify-totp` — pending token valid 10 min allows brute-forcing the 6-digit TOTP to escalate from password-only to full session | ![7.4](https://img.shields.io/badge/7.4-High-orange?style=flat-square) |
| [`CVE-2026-71205`](https://github.com/cipheryx/CVE-2026-71205-PoC) | **changedetection.io** | No rate limiting on `/login` with a single shared password + PBKDF2-HMAC-SHA256 — a successful brute force gives full admin and API-key regeneration | ![6.5](https://img.shields.io/badge/6.5-Medium-yellow?style=flat-square) |
| [`CVE-2026-72585`](https://www.cve.org/CVERecord?id=CVE-2026-72585) | **Grafana** | Incomplete fix for CVE-2026-21724 — Editor role can `DELETE` protected contact points without the `alert.notifications.receivers.protected:write` permission | ![6.5](https://img.shields.io/badge/6.5-Medium-yellow?style=flat-square) |
| [`CVE-2026-105834`](https://www.cve.org/CVERecord?id=CVE-2026-105834) | **Rundeck** | Path traversal — users with project ACL can set `resources.source.N.config.file` to an absolute path, then read arbitrary files (DB passwords, LDAP bind creds) via `editProjectNodeSourceFile` | ![6.5](https://img.shields.io/badge/6.5-Medium-yellow?style=flat-square) |
| [`CVE-2026-71204`](https://github.com/cipheryx/CVE-2026-71204-PoC) | **changedetection.io** | `/settings` POST silently disables API auth: WTForms treats unchecked `api_access_token_enabled` as `False` instead of unchanged, and `dict.update()` persists it | ![6.2](https://img.shields.io/badge/6.2-Medium-yellow?style=flat-square) |
| [`CVE-2026-73525`](https://www.cve.org/CVERecord?id=CVE-2026-73525) | **Hi.Events** | CSV formula injection in XLSX organizer exports — unauth attendees supply names/answers starting with `=` and the formula executes when the organizer opens the file | ![6.1](https://img.shields.io/badge/6.1-Medium-yellow?style=flat-square) |
| [`CVE-2026-142257`](https://www.cve.org/CVERecord?id=CVE-2026-142257) | **Monica** | Stored XSS via Uploadcare — vault editors inject `javascript:` URLs into a contact's `cdn_url`; viewers who click Download run script in the Monica origin | ![5.4](https://img.shields.io/badge/5.4-Medium-yellow?style=flat-square) |
| [`CVE-2026-71203`](https://github.com/cipheryx/CVE-2026-71203-PoC) | **changedetection.io** | `/api/v1/full-spec` missing both `@auth.check_token` and `@validate_openapi_request` — unauthenticated client retrieves the full OpenAPI schema | ![5.3](https://img.shields.io/badge/5.3-Medium-yellow?style=flat-square) |
| [`CVE-2026-73529`](https://www.cve.org/CVERecord?id=CVE-2026-73529) | **Plainpad** | Unbounded `POST /v1/sessions` login — dead code in `AppHttpKernel.php` not instantiated under Laravel 11+, leaving throttle unattached | ![5.3](https://img.shields.io/badge/5.3-Medium-yellow?style=flat-square) |
| [`CVE-2026-73528`](https://www.cve.org/CVERecord?id=CVE-2026-73528) | **BookLore** | Missing `@CheckBookAccess` on six bookId-keyed endpoints in BookController / CbxReaderController / PdfReaderController — auth users read restricted libraries' metadata and outlines | ![4.3](https://img.shields.io/badge/4.3-Medium-yellow?style=flat-square) |

<br>

## ⚔️ Practical Experience

- **Hack The Box** — Master rank, 10 machines completed, handle `E1dorb3k`
- **HTB Pro Lab: Puppet** — completed mini Pro Lab simulating a realistic enterprise attack chain
- **HTB Pro Lab: Mythical** — completed mini Pro Lab simulating a realistic enterprise attack chain

<br>

## 💻 Projects

**[CDI Practice](https://cdi-practice.uz)**
Built and deployed a computer-delivered IELTS exam practice platform with authentic Cambridge Reading, Listening, and Writing sections under timed conditions. Live on a custom domain (cdi-practice.uz) in addition to its Vercel deployment.

<br>

## 🧰 Skills

**Penetration Testing**
![Web App Testing](https://img.shields.io/badge/Web_Application_Testing-263238?style=flat-square)
![Network Pentesting](https://img.shields.io/badge/Network_Penetration_Testing-263238?style=flat-square)
![Vuln Assessment](https://img.shields.io/badge/Vulnerability_Assessment-263238?style=flat-square)
![OSINT](https://img.shields.io/badge/OSINT-263238?style=flat-square)

**Security Concepts**
![Access Control](https://img.shields.io/badge/Access_Control_Testing-37474f?style=flat-square)
![Auth & Session](https://img.shields.io/badge/Authentication_%26_Session_Security-37474f?style=flat-square)
![API Security](https://img.shields.io/badge/API_Security-37474f?style=flat-square)

**Tools**
![Burp Suite](https://img.shields.io/badge/Burp_Suite-FF6633?style=flat-square)
![Nmap](https://img.shields.io/badge/Nmap-4B0082?style=flat-square&logo=nmap&logoColor=white)
![Metasploit](https://img.shields.io/badge/Metasploit-2596CD?style=flat-square)
![Kali Linux](https://img.shields.io/badge/Kali_Linux-557C94?style=flat-square&logo=kalilinux&logoColor=white)

<br>

## 🎓 Education

**Webster University Tashkent** — 2023 → Present
In progress, entering Junior year Fall 2026

**Haad Security Training Center** — 10-month Penetration Testing training program
Completed RED-0 (Fundamentals of Penetration Testing) and RED-1 (Penetration Testing Course, HPTC-certified)

<br>

## 💼 Experience

**English Teacher, HardWork Learning Center** — 2 yrs, concluded 2026
Taught English and led exam-preparation classes, building strong communication, mentoring, and presentation skills.

<br>

## 🌐 Languages

| Language | Level |
|---|---|
| Uzbek | Native |
| Tajik | Native |
| English | Advanced |
| Russian | Pre-Intermediate |

<br>

<div align="center">

---

📧 [eldornabijonov.2005@gmail.com](mailto:eldornabijonov.2005@gmail.com) &nbsp;·&nbsp; Full CVE record: [cve.org search](https://www.cve.org/CVERecord/SearchResults?query=Eldor+Nabijonov) &nbsp;·&nbsp; [dbu.gs profile](https://dbu.gs/researchers/Eldor%20Nabijonov)

</div>
