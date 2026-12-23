@TS_GIFT_01 @Gift
Feature: FirstCry Gift Certificates Presets, Custom Amount Bounds, Themes and Guest Gate

  @Static
  Scenario: Verify Gift Certificates page displays 3 tabs, 16 presets and 3 theme groups
    Given guest opens FirstCry Gift Certificates page
    When guest inspects Gift Certificates static tabs, presets and theme cards
    Then Gift page displays 3 tabs, 16 presets and 3 initial cards per theme category

  @DataDriven @Excel @DataTable
  Scenario: Verify custom amount validation from Excel by TC_ID and column table
    Given guest opens FirstCry Gift Certificates page
    Then Gift custom amounts match Excel details:
      | excelFile                              | sheetName   | tcId     | amountCol | validCol      | errCol        |
      | ToysAndGaming/firstcryTestData.xlsx    | GiftAmounts | TC_04_01 | amount    | expectedValid | expectedError |
      | ToysAndGaming/firstcryTestData.xlsx    | GiftAmounts | TC_04_02 | amount    | expectedValid | expectedError |
      | ToysAndGaming/firstcryTestData.xlsx    | GiftAmounts | TC_04_03 | amount    | expectedValid | expectedError |
      | ToysAndGaming/firstcryTestData.xlsx    | GiftAmounts | TC_04_04 | amount    | expectedValid | expectedError |
      | ToysAndGaming/firstcryTestData.xlsx    | GiftAmounts | TC_04_05 | amount    | expectedValid | expectedError |
      | ToysAndGaming/firstcryTestData.xlsx    | GiftAmounts | TC_04_06 | amount    | expectedValid | expectedError |
      | ToysAndGaming/firstcryTestData.xlsx    | GiftAmounts | TC_04_07 | amount    | expectedValid | expectedError |

  @Negative
  Scenario Outline: Verify non-numeric characters are blocked in Gift custom amount field
    Given guest opens FirstCry Gift Certificates page
    When guest types non-numeric characters "<badInput>" into custom amount field
    Then Gift custom amount input remains empty

    Examples:
      | badInput |
      | abc      |
      | @#$      |

  @Boundary
  Scenario Outline: Verify [100, 15000] denomination bounds and 5-digit maxlength truncation
    Given guest opens FirstCry Gift Certificates page
    When guest tests boundary custom amount "<amount>" on Gift Certificates page
    Then Gift amount outcome is "<outcome>" with length <= 5 and error "<expectedError>"

    Examples:
      | amount | outcome | expectedError                      |
      | 99     | invalid | The Minimum amount is ₹100         |
      | 100    | valid   |                                    |
      | 15000  | valid   |                                    |
      | 15001  | invalid | The Maximum amount limit is ₹15000 |
      | 123456 | valid   |                                    |

  @Parametric @Functional
  Scenario: Expand Occasion and Festival themes, select ₹1000 preset and verify guest gate
    Given guest opens FirstCry Gift Certificates page
    When guest expands VIEW ALL themes, selects ₹1000 preset and clicks Gifted To Me tab
    Then Occasion and Festival expand to 6 cards and guest redirects to login with "gifttome=1"


  @DataDriven @Excel @CellRef @DataTable
  Scenario: Verify Gift custom amount from Excel using file name, sheet name and cell references
    Given guest opens FirstCry Gift Certificates page
    Then Gift custom amounts match Excel cell references:
      | excelFile           | sheetName | amountCell | validCell | errorCell |
      | secondTestData.xlsx | GiftData  | A2         | B2        | C2        |
      | secondTestData.xlsx | GiftData  | A4         | B4        | C4        |
