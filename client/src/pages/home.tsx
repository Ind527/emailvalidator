import Navigation from "@/components/navigation";
import EmailValidator from "@/components/email-validator";
import Testimonials from "@/components/testimonials";
import Pricing from "@/components/pricing";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Crown, Shield, Clock, CheckCircle, NotebookPen, UserCircle, ShieldCheck, Code, List, Star } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

const features = [
  {
    icon: CheckCircle,
    title: "Format check",
    description: "Instantly verify email format and syntax compliance with RFC standards."
  },
  {
    icon: NotebookPen, 
    title: "Delivery check",
    description: "Real-time verification of email deliverability and mailbox existence."
  },
  {
    icon: UserCircle,
    title: "Email profiling", 
    description: "Advanced analysis of email patterns and user behavior indicators."
  },
  {
    icon: ShieldCheck,
    title: "Blocklists",
    description: "Protection against known spam domains and disposable email services."
  },
  {
    icon: Code,
    title: "No-code APIs",
    description: "Easy integration with popular tools and platforms without coding."
  },
  {
    icon: List,
    title: "Mailing lists", 
    description: "Bulk validation and cleaning of large email databases efficiently."
  }
];

const useCases = [
  {
    title: "Email marketing",
    description: "Protect you from emailing non-existent addresses, which can increase your bounce rate and damage your reputation.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=200"
  },
  {
    title: "Bot signups", 
    description: "Detect invalid addresses before they register, prevent spam and fake users and keep a high quality user database.",
    image: "https://images.unsplash.com/photo-1563206767-5b18f218e8de?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=200"
  },
  {
    title: "Fraud prevention",
    description: "Detect disposable email addresses, catch users trying to use multiple accounts and prevent fraud before they can do any harm.", 
    image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=200"
  }
];

const faqs = [
  {
    question: "Can I cancel my subscription?",
    answer: "Yes, you can cancel your subscription at any time. There are no long-term contracts or cancellation fees."
  },
  {
    question: "Can I change my plan?", 
    answer: "Absolutely! You can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle."
  },
  {
    question: "Do you offer discounts for non-profits?",
    answer: "Yes, we offer special pricing for non-profit organizations. Please contact our support team for more information."
  },
  {
    question: "Is the unlimited plan really unlimited?",
    answer: "Yes, the unlimited plan has no restrictions on the number of email validations you can perform monthly."
  },
  {
    question: "Can I try it for free?",
    answer: "Yes! Every new account comes with 50 free validation credits. No credit card required to get started."
  }
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="pt-16">
        {/* Hero Section */}
        <section className="gradient-bg py-20 sm:py-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center mb-6">
                <Badge variant="secondary" className="bg-primary/10 text-primary px-3 py-1 text-sm font-medium flex items-center space-x-2">
                  <Crown className="w-4 h-4" />
                  <span data-testid="text-user-count">+10,572 users</span>
                </Badge>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
                <span className="text-foreground">Simple, fast</span>
                <span className="text-primary">, and secure</span><br />
                <span className="text-foreground">email validation service</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Email Validation API: Clean Lists, Boost Deliverability & Maximize ROI.<br />
                Remove fake emails and spam users from your email lists.
              </p>
              <div className="flex flex-wrap justify-center gap-4 mb-8">
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4 text-primary" />
                  <span>GDPR Compliant</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>99.99% availability</span>
                </div>
              </div>
            </div>

            {/* Email Validation Tool */}
            <EmailValidator />
            
            <div className="text-center mt-8">
              <Button size="lg" className="text-lg px-8 py-4 mb-4" data-testid="button-get-started-free">
                Get started for free
              </Button>
              <p className="text-sm text-muted-foreground">Includes 50 free credits</p>
              <div className="flex items-center justify-center mt-4">
                <img 
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=400" 
                  alt="Professional email validation dashboard interface" 
                  className="rounded-lg shadow-lg opacity-50 max-w-xs" 
                />
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <Testimonials />

        {/* Features Section */}
        <section id="features" className="py-20 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                What does <span className="text-primary">EmailValidator Pro</span> exactly do?
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                tl;dr — Remove invalid recipients, block fake users and bots, prevent fraud, and help you save money.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => {
                const IconComponent = feature.icon;
                return (
                  <div key={index} className="feature-card bg-card rounded-xl p-6 shadow-sm border border-border">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3" data-testid={`text-feature-title-${index}`}>
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground" data-testid={`text-feature-description-${index}`}>
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="text-center mt-16">
              <img 
                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1200&h=600" 
                alt="Data analytics charts showing email validation statistics and performance metrics" 
                className="mx-auto rounded-2xl shadow-lg max-w-4xl" 
              />
              <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="text-stat-spelling">2-3%</div>
                  <div className="text-sm text-muted-foreground">make spelling mistakes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="text-stat-fake">3-4%</div>
                  <div className="text-sm text-muted-foreground">make up their address</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="text-stat-spam">~2%</div>
                  <div className="text-sm text-muted-foreground">are spam signups</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="text-stat-temp">~1%</div>
                  <div className="text-sm text-muted-foreground">use temporary addresses</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="py-20 bg-muted">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                Use cases for <span className="text-primary">EmailValidator Pro</span>
              </h2>
              <p className="text-xl text-muted-foreground">
                If you're running a newsletter, an e-commerce, a SaaS, or marketing campaigns, EmailValidator Pro is for you.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {useCases.map((useCase, index) => (
                <Card key={index} className="shadow-sm border border-border">
                  <CardContent className="p-8">
                    <div className="mb-6">
                      <img 
                        src={useCase.image} 
                        alt={`${useCase.title} interface`}
                        className="w-full h-48 object-cover rounded-lg" 
                        data-testid={`img-use-case-${index}`}
                      />
                    </div>
                    <h3 className="text-2xl font-bold mb-4" data-testid={`text-use-case-title-${index}`}>
                      {useCase.title}
                    </h3>
                    <p className="text-muted-foreground mb-6" data-testid={`text-use-case-description-${index}`}>
                      {useCase.description}
                    </p>
                    <Button data-testid={`button-use-case-${index}`}>
                      Get started for free
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Integration Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                  No-code integrations with your favourite tools
                </h2>
                <p className="text-xl text-muted-foreground mb-8">
                  We've built simple integrations with the most famous no-code tools. Start building today with 🧡 Zapier or 💜 Make.
                </p>
                <Button size="lg" className="text-lg px-8 py-4" data-testid="button-integrations">
                  Get started
                </Button>
              </div>
              <div className="text-center">
                <img 
                  src="https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=600&h=400" 
                  alt="Visual representation of various software integrations and API connections" 
                  className="rounded-2xl shadow-lg mx-auto" 
                />
              </div>
            </div>
            
            {/* Reliability Section */}
            <div className="mt-20 text-center">
              <h3 className="text-3xl font-bold mb-6">Up and running now, then, and always</h3>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                We know how important it is to have a reliable service. That's why we've built a rock solid service that has been running with a 99.9% uptime consistently.
              </p>
              
              <Card className="max-w-md mx-auto mb-8">
                <CardContent className="p-8">
                  <h4 className="text-lg font-semibold mb-4">Service status</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">EmailValidator Pro</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium" data-testid="text-uptime-main">100.00% uptime</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">API</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium" data-testid="text-uptime-api">99.993% uptime</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6">
                    <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                      Operational
                    </Badge>
                  </div>
                </CardContent>
              </Card>
              
              <Button size="lg" className="text-lg px-8 py-4" data-testid="button-start-free">
                Start for free
              </Button>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <Pricing />

        {/* FAQ Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">Frequently Asked Questions</h2>
              <p className="text-xl text-muted-foreground">
                Can't find the answer you're looking for? Don't hesitate to get in touch with our customer support team.
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-4">
              {faqs.map((faq, index) => (
                <Card key={index} className="border border-border">
                  <CardContent className="p-0">
                    <button 
                      className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-muted transition-colors"
                      onClick={() => toggleFaq(index)}
                      data-testid={`button-faq-${index}`}
                    >
                      <span className="font-medium">{faq.question}</span>
                      <span className={`text-muted-foreground transition-transform ${openFaq === index ? 'rotate-180' : ''}`}>
                        ▼
                      </span>
                    </button>
                    {openFaq === index && (
                      <div className="px-6 pb-4 text-muted-foreground" data-testid={`text-faq-answer-${index}`}>
                        {faq.answer}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Crown className="text-primary text-xl" />
                <span className="text-lg font-bold">EmailValidator Pro</span>
              </div>
              <p className="text-muted-foreground text-sm">
                Simple, fast, and secure email validation service for modern businesses.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2">
                <li><a href="#features" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Features</a></li>
                <li><a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Pricing</a></li>
                <li><a href="#api" className="text-muted-foreground hover:text-foreground transition-colors text-sm">API</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Integrations</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Documentation</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Help Center</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Contact Us</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Status</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">About</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Blog</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Privacy</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Terms</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-8 text-center">
            <p className="text-muted-foreground text-sm">
              © 2024 EmailValidator Pro. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
