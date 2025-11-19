# Sample Translation with Corruptions

This file demonstrates common Liquid template corruptions that can occur in translations.

## Example 1: Data Variables Corruption

Corrupted: {% data variables.product.prodname_dotcom %}}
Corrupted: {% data variables.product.prodname_enterprise %}}

## Example 2: Data Reusables Corruption  

Corrupted: {% data reusables.enterprise.example %}}
Corrupted: {% data reusables.user.settings %}}

## Example 3: Ifversion Corruption

{% ifversion fpt %}
This content is conditional.
{% endif %}

## Correct Syntax (for comparison)

Correct: {% data variables.product.prodname_dotcom %}
Correct: {% data reusables.enterprise.example %}
Correct: {% ifversion fpt %}
