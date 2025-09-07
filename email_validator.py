#!/usr/bin/env python3
"""
Email Validator Python Script
Validasi email dengan akurasi tinggi untuk deteksi email aktif/tidak aktif
"""

import re
import socket
import smtplib
import dns.resolver
from typing import Dict, List, Optional, Tuple
import time
import random

class EmailValidator:
    def __init__(self):
        """Inisialisasi validator dengan domain lists"""
        
        # Domain disposable/temporary yang harus ditolak
        self.disposable_domains = {
            '10minutemail.com', 'tempmail.org', 'guerrillamail.com', 'mailinator.com',
            'throwaway.email', 'temp-mail.org', 'getairmail.com', 'fakeinbox.com',
            'maildrop.cc', 'yopmail.com', 'mohmal.com', 'emailondeck.com',
            'sharklasers.com', 'grr.la', 'guerrillamailblock.com', 'pokemail.net',
            'spam4.me', 'bccto.me', 'chacuo.net', 'armyspy.com', 'cuvox.de',
            'dayrep.com', 'fleckens.hu', 'gustr.com', 'jourrapide.com',
            'mailmetrash.com', 'superrito.com', 'teleworm.us', 'rhyta.com'
        }
        
        # Domain legitimate yang terpercaya
        self.legitimate_domains = {
            'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com',
            'icloud.com', 'protonmail.com', 'aol.com', 'mail.com', 'zoho.com',
            'yahoo.co.id', 'yahoo.co.uk', 'gmx.com', 'web.de', 'yandex.com'
        }
        
        # Domain yang diketahui fake/problematic
        self.problematic_domains = {
            'test.com', 'example.com', 'example.org', 'example.net',
            'fake.com', 'invalid.com', 'dummy.com', 'notreal.com'
        }
        
        # Pattern email yang valid
        self.email_pattern = re.compile(
            r'^[a-zA-Z0-9.!#$%&\'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$'
        )
        
        # Pattern mencurigakan
        self.suspicious_patterns = [
            re.compile(r'^(test|admin|info|no-?reply|support|fake|dummy|invalid)$', re.I),
            re.compile(r'^\d{8,}$'),  # Hanya angka panjang
            re.compile(r'^[a-z]{1,2}$', re.I),  # Terlalu pendek
            re.compile(r'[._-]{3,}'),  # Karakter khusus berulang
            re.compile(r'^(a+|1+|test|admin)\d*$', re.I)  # Pattern test umum
        ]

    def validate_syntax(self, email: str) -> Tuple[bool, str]:
        """Validasi sintaks email"""
        if not email or '@' not in email:
            return False, "Format email tidak valid"
        
        if not self.email_pattern.match(email):
            return False, "Format email tidak sesuai standar RFC"
        
        local_part, domain = email.split('@', 1)
        
        if len(local_part) > 64:
            return False, "Local part terlalu panjang"
        
        if len(domain) > 253:
            return False, "Domain terlalu panjang"
        
        return True, "Sintaks valid"

    def check_domain_mx(self, domain: str) -> Tuple[bool, str, List[str]]:
        """Cek MX record domain"""
        try:
            mx_records = dns.resolver.resolve(domain, 'MX')
            mx_hosts = [str(mx.exchange).rstrip('.') for mx in mx_records]
            return True, "Domain memiliki mail server", mx_hosts
        except dns.resolver.NXDOMAIN:
            return False, "Domain tidak ada", []
        except dns.resolver.NoAnswer:
            return False, "Domain tidak memiliki mail server", []
        except Exception as e:
            return False, f"Gagal cek domain: {str(e)}", []

    def check_smtp_deliverable(self, email: str, mx_hosts: List[str]) -> Tuple[bool, str]:
        """Cek apakah email bisa menerima email via SMTP"""
        if not mx_hosts:
            return False, "Tidak ada mail server"
        
        # Pilih MX host dengan prioritas tertinggi
        mx_host = mx_hosts[0]
        
        try:
            # Connect ke SMTP server
            server = smtplib.SMTP(timeout=10)
            server.connect(mx_host, 25)
            server.helo('validator.com')
            
            # Test dengan email pengirim dummy
            server.mail('test@validator.com')
            
            # Cek apakah email penerima diterima
            code, message = server.rcpt(email)
            server.quit()
            
            if code == 250:
                return True, "Email aktif dan dapat menerima email"
            elif code == 550:
                return False, "Email tidak ada atau tidak aktif"
            else:
                return False, f"Server response: {code} - {message.decode() if isinstance(message, bytes) else message}"
                
        except smtplib.SMTPConnectError:
            return False, "Tidak dapat terhubung ke mail server"
        except smtplib.SMTPServerDisconnected:
            return False, "Koneksi terputus dari mail server"
        except socket.timeout:
            return False, "Timeout saat menghubungi mail server"
        except Exception as e:
            return False, f"Error SMTP: {str(e)}"

    def validate_email(self, email: str, check_smtp: bool = True) -> Dict:
        """
        Validasi email lengkap
        
        Args:
            email: Email yang akan divalidasi
            check_smtp: Apakah melakukan pengecekan SMTP (default: True)
            
        Returns:
            Dict dengan hasil validasi
        """
        email = email.strip().lower()
        
        result = {
            'email': email,
            'valid': False,
            'confidence': 0,
            'status': 'invalid',
            'details': '',
            'checks': {
                'syntax_valid': False,
                'domain_exists': False,
                'mx_records': False,
                'smtp_check': False,
                'disposable': False,
                'suspicious': False
            }
        }
        
        # 1. Validasi sintaks
        syntax_valid, syntax_msg = self.validate_syntax(email)
        result['checks']['syntax_valid'] = syntax_valid
        
        if not syntax_valid:
            result['details'] = f"Email tidak valid: {syntax_msg}"
            return result
        
        local_part, domain = email.split('@')
        
        # 2. Cek domain problematic
        if domain in self.problematic_domains:
            result['details'] = "Email tidak valid: Domain fake/testing"
            return result
        
        # 3. Cek disposable domain
        if domain in self.disposable_domains:
            result['checks']['disposable'] = True
            result['details'] = "Email tidak valid: Menggunakan layanan email temporary"
            return result
        
        # 4. Cek pattern mencurigakan
        suspicious = any(pattern.match(local_part) for pattern in self.suspicious_patterns)
        result['checks']['suspicious'] = suspicious
        
        # 5. Cek MX records
        domain_valid, domain_msg, mx_hosts = self.check_domain_mx(domain)
        result['checks']['domain_exists'] = domain_valid
        result['checks']['mx_records'] = bool(mx_hosts)
        
        if not domain_valid:
            result['details'] = f"Email tidak valid: {domain_msg}"
            return result
        
        # 6. SMTP Check (opsional)
        smtp_valid = False
        smtp_msg = "SMTP check dilewati"
        
        if check_smtp and mx_hosts:
            # Add delay untuk menghindari rate limiting
            time.sleep(random.uniform(0.5, 2.0))
            smtp_valid, smtp_msg = self.check_smtp_deliverable(email, mx_hosts)
            result['checks']['smtp_check'] = smtp_valid
        
        # 7. Hitung confidence dan status final
        confidence = 0
        
        # Base confidence untuk sintaks dan domain valid
        confidence += 40
        
        # Boost untuk domain legitimate
        if domain in self.legitimate_domains:
            confidence += 30
            
        # SMTP check result
        if check_smtp:
            if smtp_valid:
                confidence += 25
            else:
                confidence -= 20
                
        # Penalty untuk suspicious pattern
        if suspicious:
            confidence -= 30
            
        # Normalize confidence
        confidence = max(0, min(100, confidence))
        result['confidence'] = confidence
        
        # Tentukan status final
        if confidence >= 70:
            result['valid'] = True
            result['status'] = 'valid'
            if smtp_valid:
                result['details'] = "Email valid dan aktif - dapat menerima email"
            else:
                result['details'] = "Email valid - domain terpercaya"
        elif confidence >= 40:
            result['status'] = 'risky'
            result['details'] = "Email mungkin valid tapi perlu verifikasi lebih lanjut"
        else:
            result['status'] = 'invalid'
            if not smtp_valid and check_smtp:
                result['details'] = f"Email tidak valid: {smtp_msg}"
            else:
                result['details'] = "Email tidak valid - confidence rendah"
                
        return result

    def validate_bulk(self, emails: List[str], check_smtp: bool = False) -> List[Dict]:
        """
        Validasi email dalam jumlah besar
        
        Args:
            emails: List email yang akan divalidasi
            check_smtp: Apakah melakukan pengecekan SMTP (default: False untuk bulk)
            
        Returns:
            List hasil validasi
        """
        results = []
        total = len(emails)
        
        print(f"Memulai validasi {total} email...")
        
        for i, email in enumerate(emails, 1):
            print(f"Progress: {i}/{total} - Validating {email}")
            result = self.validate_email(email, check_smtp)
            results.append(result)
            
            # Delay untuk bulk processing
            if check_smtp:
                time.sleep(random.uniform(1.0, 3.0))
            
        return results

def main():
    """Contoh penggunaan"""
    validator = EmailValidator()
    
    # Test emails
    test_emails = [
        "user@gmail.com",
        "test@test.com", 
        "admin@mailinator.com",
        "valid.email@yahoo.com",
        "notexist@nonexistentdomain12345.com",
        "invalid-email",
        "user@outlook.com"
    ]
    
    print("=== EMAIL VALIDATOR PYTHON ===\n")
    
    for email in test_emails:
        print(f"Checking: {email}")
        result = validator.validate_email(email, check_smtp=False)  # Set True untuk SMTP check
        
        print(f"  Status: {result['status'].upper()}")
        print(f"  Valid: {result['valid']}")
        print(f"  Confidence: {result['confidence']}%")
        print(f"  Details: {result['details']}")
        print(f"  Checks: {result['checks']}")
        print("-" * 50)

if __name__ == "__main__":
    main()