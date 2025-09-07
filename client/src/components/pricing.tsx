import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Pro",
    price: "$4.80",
    originalPrice: "$48",
    description: "per user per month",
    features: [
      "Enable list validation",
      "10,000 validations per month included", 
      "$0.005 per extra validation"
    ]
  },
  {
    name: "Business", 
    price: "$9.80",
    originalPrice: "$98",
    description: "per user per month",
    features: [
      "Enable list validation",
      "50,000 validations per month included",
      "$0.002 per extra validation"
    ]
  },
  {
    name: "Unlimited",
    price: "$49.80", 
    originalPrice: "$498",
    description: "per user per month",
    popular: true,
    features: [
      "Enable list validation",
      "Unlimited validations"
    ]
  },
  {
    name: "Enterprise",
    price: "$1,899",
    description: "per user per month", 
    features: [
      "Enable list validation",
      "Unlimited validations",
      "99.99% Guaranteed Uptime SLA",
      "Priority support"
    ]
  }
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-20 bg-muted">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
            Get started with <span className="text-primary">90% off</span> your first month
          </h2>
          <p className="text-xl text-muted-foreground">
            All paid plans include API access and list validation.<br />
            Need extra validations? No problem. We've got you covered.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <Card 
              key={plan.name} 
              className={`relative ${plan.popular ? 'border-2 border-primary' : ''}`}
              data-testid={`card-plan-${plan.name.toLowerCase()}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">
                    Most popular
                  </Badge>
                </div>
              )}
              
              <CardHeader>
                <CardTitle className="text-xl font-bold" data-testid={`text-plan-name-${plan.name.toLowerCase()}`}>
                  {plan.name}
                </CardTitle>
                <div className="mb-6">
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-bold" data-testid={`text-price-${plan.name.toLowerCase()}`}>
                      {plan.price}
                    </span>
                    {plan.originalPrice && (
                      <span className="text-muted-foreground line-through">
                        {plan.originalPrice}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                </div>
              </CardHeader>
              
              <CardContent>
                <Button 
                  className="w-full mb-6" 
                  variant={plan.popular ? "default" : "outline"}
                  data-testid={`button-get-started-${plan.name.toLowerCase()}`}
                >
                  Get started
                </Button>
                
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-sm" data-testid={`text-feature-${plan.name.toLowerCase()}-${index}`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
