"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Github, Linkedin, Mail, ShieldCheck, Twitter } from "lucide-react";
import { FOOTER_COLUMNS, LEGAL_LINKS, SITE_CONFIG } from "@/config/site";
import { Badge, BrandMark, Button, Input } from "@/components/ui";
import { Container } from "./Section";

const SOCIAL_LINKS = [
  { label: "GitHub", href: "#github", icon: Github },
  { label: "X / Twitter", href: "#twitter", icon: Twitter },
  { label: "LinkedIn", href: "#linkedin", icon: Linkedin },
];

export function Footer() {
  const [email, setEmail] = React.useState("");
  const [subscribed, setSubscribed] = React.useState(false);

  const handleSubscribe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="relative bg-transparent">
      <Container className="py-14 md:py-18">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand, Status & Newsletter Column */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            <Link href="/" className="w-fit rounded-lg focus-ring">
              <BrandMark size="md" />
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-text-secondary">
              {SITE_CONFIG.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="success" size="sm" dot pulse>
                {SITE_CONFIG.statusLabel}
              </Badge>
              <Badge
                variant="purple"
                size="sm"
                icon={<ShieldCheck className="h-3 w-3" aria-hidden="true" />}
              >
                SOC 2 Type II
              </Badge>
            </div>

            <form
              onSubmit={handleSubscribe}
              className="mt-2 flex max-w-sm flex-col gap-2"
              aria-label="Threat intelligence newsletter"
            >
              <label
                htmlFor="footer-newsletter-email"
                className="text-xs font-medium uppercase tracking-wider text-text-muted"
              >
                Security briefings
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="you@company.com"
                  inputSize="sm"
                  leftIcon={<Mail className="h-3.5 w-3.5" />}
                  required
                  wrapperClassName="flex-1"
                />
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Subscribe
                </Button>
              </div>
              {subscribed && (
                <p className="text-xs text-success-400">
                  Subscribed to weekly threat research updates.
                </p>
              )}
            </form>
          </div>

          {/* Responsive Footer Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="flex flex-col gap-3.5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-text-primary">
                  {column.title}
                </h3>
                <ul className="flex flex-col gap-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center gap-2 text-sm text-text-secondary transition-colors duration-150 hover:text-cyan-300 focus-ring rounded-sm"
                      >
                        <span>{link.label}</span>
                        {link.badge && (
                          <Badge
                            variant={link.badge === "New" ? "cyan" : "purple"}
                            size="sm"
                          >
                            {link.badge}
                          </Badge>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Legal & Social Bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-border-subtle pt-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2">
            <p className="text-xs text-text-muted">{SITE_CONFIG.copyright}</p>
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {LEGAL_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-xs text-text-muted transition-colors hover:text-text-secondary focus-ring rounded-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                aria-label={label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-1 text-text-secondary transition-colors hover:border-border-cyan hover:text-cyan-300 focus-ring"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
