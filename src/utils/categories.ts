// Comprehensive Expense Category System with Icons
// Covers all possible personal expense types for Indian users
// This is the AUTHORITATIVE source for all categories used across the app

import { Category } from '../types';

export type IconType = 'emoji' | 'lucide';
export type CategoryGroup =
  | 'food'
  | 'transport'
  | 'housing'
  | 'shopping'
  | 'health'
  | 'education'
  | 'entertainment'
  | 'personal'
  | 'financial'
  | 'family'
  | 'religious'
  | 'business'
  | 'misc';

export interface CategoryWithIcon extends Omit<Category, 'icon'> {
  iconType: IconType;
  emoji: string;
  icon: string; // alias for emoji (compatibility with DEFAULT_CATEGORIES shape)
  group: CategoryGroup;
  keywords: string[];
}

// Helper to create category with icon
const createCategory = (
  id: string,
  name: string,
  emoji: string,
  color: string,
  group: CategoryGroup,
  isDefault: boolean,
  keywords: string[],
  translations: Record<string, string>
): CategoryWithIcon => ({
  id,
  name,
  icon: emoji,
  iconType: 'emoji' as const,
  emoji,
  color,
  group,
  isDefault,
  keywords,
  nameTamil: translations.ta,
  nameHindi: translations.hi,
  nameTelugu: translations.te,
  nameKannada: translations.kn,
  nameMalayalam: translations.ml,
});

export const COMPREHENSIVE_CATEGORIES: CategoryWithIcon[] = [
  // FOOD & DINING
  createCategory('tea-coffee', 'Tea/Coffee', '☕', '#D97706', 'food', true,
    ['tea', 'coffee', 'chai', 'cafe', 'snacks', 'டீ', 'காபி', 'चाय', 'कॉफी'],
    { ta: 'டீ/காபி', hi: 'चाय/कॉफी', te: 'టీ/కాఫీ', kn: 'ಚಹಾ/ಕಾಫಿ', ml: 'ചായ/കാപ്പി' }),

  createCategory('food-home', 'Home Food', '🍛', '#DC2626', 'food', true,
    ['food', 'lunch', 'dinner', 'breakfast', 'meal', 'ration', 'சாப்பாடு', 'உணவு', 'खाना', 'भोजन'],
    { ta: 'வீட்டு உணவு', hi: 'घर का खाना', te: 'ఇంటి భోజనం', kn: 'ಮನೆಯ ಊಟ', ml: 'വീട്ടിലെ ഭക്ഷണം' }),

  createCategory('restaurant', 'Restaurant', '🍽️', '#EA580C', 'food', false,
    ['restaurant', 'hotel', 'dining', 'zomato', 'swiggy', 'உணவகம்', 'रेस्तरां', 'హోటల్'],
    { ta: 'உணவகம்', hi: 'रेस्तरां', te: 'రెస్టారెంట్', kn: 'ರೆಸ್ಟೋರೆಂಟ್', ml: 'റെസ്റ്റോറന്റ്' }),

  createCategory('water', 'Water Can', '💧', '#0EA5E9', 'food', true,
    ['water', 'can', 'bottle', 'drinking', 'தண்ணீர்', 'குடிநீர்', 'पानी', 'నీళ్లు'],
    { ta: 'தண்ணீர் கேன்', hi: 'पानी का कैन', te: 'నీటి క్యాన్', kn: 'ನೀರಿನ ಕ್ಯಾನ್', ml: 'വെള്ള ക്യാൻ' }),

  // TRANSPORTATION
  createCategory('petrol', 'Petrol/Fuel', '⛽', '#7C3AED', 'transport', true,
    ['petrol', 'fuel', 'diesel', 'bike', 'vehicle', 'பெட்ரோல்', 'எரிபொருள்', 'पेट्रोल', 'इंधन'],
    { ta: 'பெட்ரோல்/எரிபொருள்', hi: 'पेट्रोल/ईंधन', te: 'పెట్రోల్/ఇంధనం', kn: 'ಪೆಟ್ರೋಲ್/ಇಂಧನ', ml: 'പെട്രോൾ/ഇന്ധനം' }),

  createCategory('auto', 'Auto/Taxi', '🛺', '#2563EB', 'transport', true,
    ['auto', 'rickshaw', 'taxi', 'cab', 'ola', 'uber', 'ஆட்டோ', 'டாக்ஸி', 'ऑटो', 'टैक्सी'],
    { ta: 'ஆட்டோ/டாக்ஸி', hi: 'ऑटो/टैक्सी', te: 'ఆటో/టాక్సీ', kn: 'ಆಟೋ/ಟ್ಯಾಕ್ಸಿ', ml: 'ഓട്ടോ/ടാക്സി' }),

  createCategory('public-transport', 'Bus/Train', '🚌', '#3B82F6', 'transport', false,
    ['bus', 'train', 'metro', 'public transport', 'pass', 'பேருந்து', 'ரயில்', 'बस', 'ट्रेन'],
    { ta: 'பஸ்/ரயில்', hi: 'बस/ट्रेन', te: 'బస్/రైలు', kn: 'ಬಸ್/ರೈಲು', ml: 'ബസ്/ട്രെയിൻ' }),

  createCategory('vehicle-maintenance', 'Vehicle Service', '🔧', '#6B7280', 'transport', false,
    ['service', 'repair', 'maintenance', 'mechanic', 'spare parts', 'வாகனம்', 'सर्विस'],
    { ta: 'வாகன சேவை', hi: 'वाहन सेवा', te: 'వాహన సర్వీస్', kn: 'ವಾಹನ ಸೇವೆ', ml: 'വാഹന സർവീസ്' }),

  createCategory('parking-toll', 'Parking/Toll', '🅿️', '#64748B', 'transport', false,
    ['parking', 'toll', 'fine', 'challan', 'பார்க்கிங்', 'टोल'],
    { ta: 'பார்க்கிங்/டோல்', hi: 'पार्किंग/टोल', te: 'పార్కింగ్/టోల్', kn: 'ಪಾರ್ಕಿಂಗ್/ಟೋಲ್', ml: 'പാർക്കിംഗ്/ടോൾ' }),

  // HOUSING
  createCategory('rent', 'Rent', '🏠', '#0891B2', 'housing', true,
    ['rent', 'house', 'home', 'lease', 'வாடகை', 'किराया', 'అద్దె'],
    { ta: 'வாடகை', hi: 'किराया', te: 'అద్దె', kn: 'ಬಾಡಿಗೆ', ml: 'വാടക' }),

  createCategory('eb-bill', 'Electricity Bill', '💡', '#FBBF24', 'housing', true,
    ['eb', 'electricity', 'bill', 'power', 'current', 'மின்சாரம்', 'बिजली', 'కరెంట్'],
    { ta: 'மின்சார கட்டணம்', hi: 'बिजली बिल', te: 'కరెంట్ బిల్లు', kn: 'ವಿದ್ಯುತ್ ಬಿಲ್', ml: 'വൈദ്യുതി ബില്ല്' }),

  createCategory('internet-phone', 'Internet/Phone', '📱', '#8B5CF6', 'housing', false,
    ['internet', 'phone', 'mobile', 'recharge', 'wifi', 'broadband', 'ஜியோ', 'ஏர்டெல்'],
    { ta: 'இணையம்/போன்', hi: 'इंटरनेट/फोन', te: 'ఇంటర్నెట్/ఫోన్', kn: 'ಇಂಟರ್ನೆಟ್/ಫೋನ್', ml: 'ഇന്റർനെറ്റ്/ഫോൺ' }),

  createCategory('maintenance', 'Home Maintenance', '🔨', '#92400E', 'housing', false,
    ['maintenance', 'repair', 'plumber', 'electrician', 'painting', 'வீடு', 'रखरखाव'],
    { ta: 'வீடு பராமரிப்பு', hi: 'घर रखरखाव', te: 'ఇంటి నిర్వహణ', kn: 'ಮನೆ ನಿರ್ವಹಣೆ', ml: 'വീട് പരിപാലനം' }),

  // SHOPPING
  createCategory('clothes', 'Clothes', '👕', '#EC4899', 'shopping', false,
    ['clothes', 'dress', 'shopping', 'mall', 'fabric', 'துணி', 'कपड़े', 'బట్టలు'],
    { ta: 'துணி', hi: 'कपड़े', te: 'బట్టలు', kn: 'ಬಟ್ಟೆ', ml: 'വസ്ത്രം' }),

  createCategory('electronics', 'Electronics', '📱', '#6366F1', 'shopping', false,
    ['electronics', 'phone', 'laptop', 'gadget', 'mobile', 'மின்னணு', 'इलेक्ट्रॉनिक्स'],
    { ta: 'மின்னணு', hi: 'इलेक्ट्रॉनिक्स', te: 'ఎలక్ట్రానిక్స్', kn: 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್', ml: 'ഇലക്ട്രോണിക്സ്' }),

  createCategory('home-items', 'Home Items', '🏪', '#A855F7', 'shopping', false,
    ['home', 'furniture', 'utensils', 'decor', 'வீடு', 'सामान', 'ഫർണിച്ചർ'],
    { ta: 'வீட்டுப் பொருட்கள்', hi: 'घर का सामान', te: 'ఇంటి సామాను', kn: 'ಮನೆಯ ಸಾಮಾನು', ml: 'വീട്ടുസാധനങ്ങൾ' }),

  createCategory('gifts', 'Gifts', '🎁', '#F472B6', 'shopping', false,
    ['gift', 'present', 'birthday', 'wedding', 'festival', 'பரிசு', 'उपहार', 'బహుమతి'],
    { ta: 'பரிசுகள்', hi: 'उपहार', te: 'బహుమతులు', kn: 'ಉಡುಗೊರೆ', ml: 'സമ്മാനങ്ങൾ' }),

  // HEALTH
  createCategory('medical', 'Medicine', '💊', '#EF4444', 'health', true,
    ['medical', 'medicine', 'pharmacy', 'health', 'மருந்து', 'मरीज', 'మందు', 'മരുന്ന്'],
    { ta: 'மருந்து', hi: 'दवा', te: 'ఔషధం', kn: 'ಔಷಧಿ', ml: 'മരുന്ന്' }),

  createCategory('doctor', 'Doctor/Hospital', '🏥', '#DC2626', 'health', false,
    ['doctor', 'hospital', 'clinic', 'consultation', 'checkup', 'மருத்துவர்', 'डॉक्टर'],
    { ta: 'மருத்துவர்/மருத்துவமனை', hi: 'डॉक्टर/अस्पताल', te: 'డాక్టర్/హాస్పిటల్', kn: 'ಡಾಕ್ಟರ್/ಆಸ್ಪತ್ರೆ', ml: 'ഡോക്ടർ/ഹോസ്പിറ്റൽ' }),

  createCategory('fitness', 'Fitness/Gym', '💪', '#F97316', 'health', false,
    ['fitness', 'gym', 'yoga', 'exercise', 'sports', 'உடற்பயிற்சி', 'जिम', 'వ్యాయామం'],
    { ta: 'உடற்பயிற்சி', hi: 'फिटनेस/जिम', te: 'ఫిట్నెస్/జిమ్', kn: 'ಫಿಟ್ನೆಸ್/ಜಿಮ್', ml: 'ഫിറ്റ്നസ്/ജിം' }),

  // EDUCATION
  createCategory('education', 'Education/Fees', '📚', '#06B6D4', 'education', true,
    ['education', 'school', 'college', 'fees', 'books', 'course', 'கல்வி', 'शिक्षा', 'फीस'],
    { ta: 'கல்வி/கட்டணம்', hi: 'शिक्षा/फीस', te: 'విద్య/ఫీజు', kn: 'ಶಿಕ್ಷಣ/ಫೀಸ್', ml: 'വിദ്യാഭ്യാസം/ഫീസ്' }),

  createCategory('books', 'Books/Stationery', '✏️', '#14B8A6', 'education', false,
    ['books', 'stationery', 'notebooks', 'pens', 'study', 'புத்தகம்', 'किताब', 'పుస్తకం'],
    { ta: 'புத்தகங்கள்/எழுதுபொருள்', hi: 'किताबें/स्टेशनरी', te: 'పుస్తకాలు/స్టేషనరీ', kn: 'ಪುಸ್ತಕಗಳು/ಸ್ಟೇಷನರಿ', ml: 'പുസ്തകങ്ങൾ/സ്റ്റേഷനറി' }),

  // ENTERTAINMENT
  createCategory('entertainment', 'Movies/Streaming', '🎬', '#F97316', 'entertainment', true,
    ['movie', 'cinema', 'netflix', 'amazon', 'prime', 'hotstar', 'படம்', 'सिनेमा', 'సినిమా'],
    { ta: 'படங்கள்/ஸ்ட்ரீமிங்', hi: 'फिल्में/स्ट्रीमिंग', te: 'సినిమాలు/స్ట్రీమింగ్', kn: 'ಸಿನಿಮಾಗಳು/ಸ್ಟ್ರೀಮಿಂಗ್', ml: 'സിനിമകൾ/സ്ട്രീമിംഗ്' }),

  createCategory('games', 'Games', '🎮', '#8B5CF6', 'entertainment', false,
    ['games', 'gaming', 'playstation', 'xbox', 'mobile games', 'விளையாட்டு', 'खेल', 'గేమ్స్'],
    { ta: 'விளையாட்டுக்கள்', hi: 'खेल', te: 'ఆటలు', kn: 'ಆಟಗಳು', ml: 'കളികൾ' }),

  createCategory('hobbies', 'Hobbies', '🎨', '#EC4899', 'entertainment', false,
    ['hobbies', 'art', 'craft', 'music', 'dance', 'பொழுதுபோக்கு', 'शौक', 'హాబీ'],
    { ta: 'பொழுதுபோக்கு', hi: 'शौक', te: 'హాబీలు', kn: 'ಹವ್ಯಾಸಗಳು', ml: 'ഹോബികൾ' }),

  // PERSONAL CARE
  createCategory('personal-care', 'Personal Care', '🧴', '#F472B6', 'personal', false,
    ['salon', 'barber', 'haircut', 'toiletries', 'cosmetics', 'சலூன்', 'सैलून', 'సెలూన్'],
    { ta: 'தனிப்பட்ட பராமரிப்பு', hi: 'व्यक्तिगत देखभाल', te: 'వ్యక్తిగత సంరక్షణ', kn: 'ವೈಯಕ್ತಿಕ ಆರೈಕೆ', ml: 'വ്യക്തിഗത പരിചരണം' }),

  createCategory('laundry', 'Laundry/Dry Clean', '🧺', '#A855F7', 'personal', false,
    ['laundry', 'wash', 'dry clean', 'dhobi', 'சலவை', 'धोबी', 'వాషింగ్'],
    { ta: 'சலவை', hi: 'धोबी/ड्राई क्लीन', te: 'ఉతుకు/డ్రై క్లీన్', kn: 'ಒಗೆಯುವುದು/ಡ್ರೈ ಕ್ಲೀನ್', ml: 'അലക്കൽ/ഡ്രൈ ക്ലീൻ' }),

  // FINANCIAL
  createCategory('emi', 'EMI/Loan', '💳', '#6366F1', 'financial', true,
    ['emi', 'loan', 'installment', 'payment', 'bank', 'கடன்', 'ईएमआई', 'రుణం'],
    { ta: 'EMI/கடன்', hi: 'ईएमआई/ऋण', te: 'ఈఎంఐ/రుణం', kn: 'ಇಎಂಐ/ಸಾಲ', ml: 'ഇഎംഐ/വായ്പ' }),

  createCategory('insurance', 'Insurance', '🛡️', '#0891B2', 'financial', false,
    ['insurance', 'policy', 'life', 'health', 'vehicle', 'காப்பீடு', 'बीमा', 'ఇన్సూరెన్స్'],
    { ta: 'காப்பீடு', hi: 'बीमा', te: 'ఇన్సూరెన్స్', kn: 'ವಿಮೆ', ml: 'ഇൻഷുറൻസ്' }),

  createCategory('investments', 'Investments', '📈', '#22C55E', 'financial', false,
    ['investment', 'sip', 'mutual fund', 'stocks', 'fd', 'முதலீடு', 'निवेश', 'మదుపు'],
    { ta: 'முதலீடுகள்', hi: 'निवेश', te: 'మదుపులు', kn: 'ಹೂಡಿಕೆಗಳು', ml: 'നിക്ഷേപങ്ങൾ' }),

  createCategory('taxes', 'Taxes', '📋', '#64748B', 'financial', false,
    ['tax', 'gst', 'income tax', 'itr', 'filing', 'வரி', 'कर', 'పన్ను'],
    { ta: 'வரிகள்', hi: 'कर', te: 'పన్నులు', kn: 'ತೆರಿಗೆಗಳು', ml: 'നികുതികൾ' }),

  // FAMILY
  createCategory('family', 'Family Expenses', '👨‍👩‍👧‍👦', '#84CC16', 'family', true,
    ['family', 'home', 'parents', 'children', 'household', 'குடும்பம்', 'परिवार', 'కుటుంబం'],
    { ta: 'குடும்ப செலவுகள்', hi: 'पारिवारिक खर्च', te: 'కుటుంబ ఖర్చులు', kn: 'ಕುಟುಂಬ ಖರ್ಚುಗಳು', ml: 'കുടുംബ ചിലവുകൾ' }),

  createCategory('children', 'Children', '👶', '#FBBF24', 'family', false,
    ['children', 'kids', 'baby', 'toys', 'school', 'குழந்தை', 'बच्चे', 'పిల్లలు'],
    { ta: 'குழந்தைகள்', hi: 'बच्चे', te: 'పిల్లలు', kn: 'ಮಕ್ಕಳು', ml: 'കുട്ടികൾ' }),

  createCategory('parents', 'Parents/Elders', '👴', '#92400E', 'family', false,
    ['parents', 'elders', 'father', 'mother', 'allowance', 'பெற்றோர்', 'माता-पिता'],
    { ta: 'பெற்றோர்/முதியோர்', hi: 'माता-पिता/बुजुर्ग', te: 'తల్లిదండ్రులు/పెద్దలు', kn: 'ಪೋಷಕರು/ಹಿರಿಯರು', ml: 'മാതാപിതാക്കൾ/മൂത്തവർ' }),

  createCategory('donations', 'Donations/Charity', '🤝', '#F59E0B', 'family', false,
    ['donation', 'charity', 'temple', 'church', 'mosque', 'நன்கொடை', 'दान', 'విరాళం'],
    { ta: 'நன்கொடை/தர்மம்', hi: 'दान/खैरात', te: 'విరాళాలు/ధర్మం', kn: 'ದಾನ/ಧರ್ಮ', ml: 'സംഭാവനകൾ/ധർമ്മം' }),

  // RELIGIOUS
  createCategory('temple', 'Temple/Pooja', '🛕', '#EC4899', 'religious', true,
    ['temple', 'pooja', 'prayer', 'offering', 'donation', 'கோவில்', 'पूजा', 'పూజ', 'ക്ഷേത്രം'],
    { ta: 'கோவில்/பூஜை', hi: 'मंदिर/पूजा', te: 'గుడి/పూజ', kn: 'ದೇವಸ್ಥಾನ/ಪూಜೆ', ml: 'ക്ഷേത്രം/പൂജ' }),

  createCategory('festivals', 'Festivals', '🪔', '#F97316', 'religious', false,
    ['festival', 'diwali', 'pongal', 'eid', 'christmas', 'திருவிழா', 'त्योहार', 'పండగ'],
    { ta: 'திருவிழாக்கள்', hi: 'त्योहार', te: 'పండగలు', kn: 'ಹಬ್ಬಗಳು', ml: 'ഉത്സവങ്ങൾ' }),

  // BUSINESS
  createCategory('business-expense', 'Business Expense', '💼', '#475569', 'business', false,
    ['business', 'office', 'work', 'professional', 'வியாபாரம்', 'व्यापार', 'బిసిനెస్'],
    { ta: 'வியாபார செலவு', hi: 'व्यापारिक खर्च', te: 'వ్యాపార ఖర్చు', kn: 'ವ್ಯಾಪಾರ ಖರ್ಚು', ml: 'ബിസിനസ്സ് ചിലവ്' }),

  createCategory('inventory', 'Inventory/Stock', '📦', '#78716C', 'business', false,
    ['inventory', 'stock', 'goods', 'products', 'wholesale', 'இன்வெண்டரி', 'इन्वेंटरी', 'స్టాక్'],
    { ta: 'இன்வெண்டரி/ஸ்டாக்', hi: 'इन्वेंटरी/स्टॉक', te: 'ఇన్వెంటరీ/స్టాక్', kn: 'ಇನ್ವೆಂಟರಿ/ಸ್ಟಾಕ್', ml: 'ഇൻവെന്ററി/സ്റ്റോക്ക്' }),

  createCategory('salary-payment', 'Salary Payment', '💰', '#22C55E', 'business', false,
    ['salary', 'employee', 'payment', 'wages', 'staff', 'சம்பளம்', 'वेतन', 'జీతం'],
    { ta: 'சம்பளம் கொடுத்தல்', hi: 'वेतन भुगतान', te: 'జీతం చెల్లింపు', kn: 'ಸಂಬಳ ಪಾವತಿ', ml: 'ശമ്പളം നൽകൽ' }),

  // INCOME
  createCategory('salary-income', 'Salary Income', '💵', '#22C55E', 'financial', true,
    ['salary', 'income', 'payment received', 'wages', 'சம்பளம்', 'वेतन', 'జీతം', 'ശമ്പളം'],
    { ta: 'சம்பளம் வருமானம்', hi: 'वेतन आय', te: 'జీతం ఆదాయం', kn: 'ಸಂಬಳ ಆದಾಯ', ml: 'ശമ്പളം വരുമാനം' }),

  createCategory('freelance', 'Freelance Income', '💻', '#10B981', 'financial', false,
    ['freelance', 'gig', 'side income', 'project', 'client', 'சுயதொழில்', 'फ्रीलांस', 'ఫ్రీలాన్స్'],
    { ta: 'சுயதொழில் வருமானம்', hi: 'फ्रीलांस आय', te: 'ఫ్రీలాన్స్ ఆదాయం', kn: 'ಫ್ರೀಲಾನ್ಸ್ ಆದಾಯ', ml: 'ഫ്രീലാൻസ് വരുമാനം' }),

  createCategory('other-income', 'Other Income', '📥', '#14B8A6', 'financial', false,
    ['other', 'miscellaneous', 'extra', 'bonus', 'interest', 'மற்ற', 'अन्य', 'ఇతర'],
    { ta: 'மற்ற வருமானம்', hi: 'अन्य आय', te: 'ఇతర ఆదాయం', kn: 'ಇತರ ಆದಾಯ', ml: 'മറ്റ് വരുമാനം' }),

  // MISCELLANEOUS
  createCategory('emergency', 'Emergency', '🚨', '#DC2626', 'misc', false,
    ['emergency', 'urgent', 'unexpected', 'crisis', 'அவசரம்', 'आपातकालीन', 'అత్యవసరం'],
    { ta: 'அவசரம்', hi: 'आपातकालीन', te: 'అత్యవసరం', kn: 'ತುರ್ತು', ml: 'അടിയന്തിര' }),

  createCategory('misc', 'Miscellaneous', '📦', '#6B7280', 'misc', true,
    ['misc', 'other', 'miscellaneous', 'random', 'unknown', 'பிற', 'विविध', 'ఇతర', 'മറ്റ്'],
    { ta: 'பிற', hi: 'विविध', te: 'ఇతర', kn: 'ಇತರ', ml: 'മറ്റ്' }),
];

// Getters
export function getCategoryById(id: string): CategoryWithIcon | undefined {
  return COMPREHENSIVE_CATEGORIES.find(cat => cat.id === id);
}

export function getCategoriesByGroup(group: CategoryGroup): CategoryWithIcon[] {
  return COMPREHENSIVE_CATEGORIES.filter(cat => cat.group === group);
}

export function getDefaultCategories(): CategoryWithIcon[] {
  return COMPREHENSIVE_CATEGORIES.filter(cat => cat.isDefault);
}

export function searchCategories(query: string): CategoryWithIcon[] {
  const lowerQuery = query.toLowerCase();
  return COMPREHENSIVE_CATEGORIES.filter(cat => {
    if (cat.keywords.some(k => k.toLowerCase().includes(lowerQuery))) return true;
    const names = [cat.name, cat.nameTamil, cat.nameHindi, cat.nameTelugu, cat.nameKannada, cat.nameMalayalam];
    return names.some(n => n?.toLowerCase().includes(lowerQuery));
  });
}

export function getGroupDisplayName(group: CategoryGroup, language: string): string {
  const names: Record<CategoryGroup, Record<string, string>> = {
    food: { en: 'Food & Dining', ta: 'உணவு', hi: 'भोजन', te: 'ఆహారం', kn: 'ಆಹಾರ', ml: 'ഭക്ഷണം' },
    transport: { en: 'Transportation', ta: 'போக்குவரத்து', hi: 'परिवहन', te: 'రవాణా', kn: 'ಸಾರಿಗೆ', ml: 'ഗതാഗതം' },
    housing: { en: 'Housing', ta: 'வீடு', hi: 'आवास', te: 'నివాసం', kn: 'ವಸತಿ', ml: 'പാർപ്പിടം' },
    shopping: { en: 'Shopping', ta: 'ஷாப்பிங்', hi: 'शॉपिंग', te: 'షాపింగ్', kn: 'ಶಾಪಿಂಗ್', ml: 'ഷോപ്പിംഗ്' },
    health: { en: 'Health', ta: 'உடல்நலம்', hi: 'स्वास्थ्य', te: 'ఆరోగ్యం', kn: 'ಆರೋಗ್ಯ', ml: 'ആരോഗ്യം' },
    education: { en: 'Education', ta: 'கல்வி', hi: 'शिक्षा', te: 'విద్య', kn: 'ಶಿಕ್ಷಣ', ml: 'വിദ്യാഭ്യാസം' },
    entertainment: { en: 'Entertainment', ta: 'பொழுதுபோக்கு', hi: 'मनोरंजन', te: 'వినోదం', kn: 'ಮನರಂಜನೆ', ml: 'വിനോദം' },
    personal: { en: 'Personal Care', ta: 'தனிப்பட்ட பராமரிப்பு', hi: 'व्यक्तिगत देखभाल', te: 'వ్యక్తిగత సంరక్షణ', kn: 'ವೈಯಕ್ತಿಕ ಆರೈಕೆ', ml: 'വ്യക്തിഗത പരിചരണം' },
    financial: { en: 'Financial', ta: 'நிதி', hi: 'वित्तीय', te: 'ఆర్థిక', kn: 'ಹಣಕಾಸು', ml: 'സാമ്പത്തിക' },
    family: { en: 'Family', ta: 'குடும்பம்', hi: 'परिवार', te: 'కుటుంబం', kn: 'ಕುಟುಂಬ', ml: 'കുടുംബം' },
    religious: { en: 'Religious', ta: 'மதம்', hi: 'धार्मिक', te: 'మతపరమైన', kn: 'ಮತీಯ', ml: 'മതപരമായ' },
    business: { en: 'Business', ta: 'வியாபாரம்', hi: 'व्यापार', te: 'వ్యాపారం', kn: 'ವ್ಯಾಪಾರ', ml: 'ബിസിനസ്സ്' },
    misc: { en: 'Miscellaneous', ta: 'பிற', hi: 'विविध', te: 'ఇతర', kn: 'ಇತರ', ml: 'മറ്റ്' },
  };
  return names[group]?.[language] || names[group]?.en || group;
}

export const GROUP_ICONS: Record<CategoryGroup, string> = {
  food: '🍽️',
  transport: '🚗',
  housing: '🏠',
  shopping: '🛍️',
  health: '💊',
  education: '📚',
  entertainment: '🎬',
  personal: '🧴',
  financial: '💰',
  family: '👨‍👩‍👧‍👦',
  religious: '🛕',
  business: '💼',
  misc: '📦',
};
