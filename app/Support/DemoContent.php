<?php

namespace App\Support;

/**
 * Placeholder news for designing the frontend. All headlines are fictional.
 * Replaced by real database queries once the backend is built.
 */
class DemoContent
{
    private const HEADLINES = [
        'national' => [
            'রাজধানীতে নতুন তিনটি ফ্লাইওভার চালুর প্রস্তুতি, যানজট কমার আশা',
            'শীত মৌসুমে বিদ্যুৎ সাশ্রয়ে নতুন নির্দেশনা দিল মন্ত্রণালয়',
            'উপকূলীয় এলাকায় ঘূর্ণিঝড় আশ্রয়কেন্দ্র বাড়ানোর উদ্যোগ',
            'দেশে প্রথমবারের মতো ডিজিটাল ভূমি রেজিস্ট্রেশন শুরু',
            'সড়ক দুর্ঘটনা কমাতে মহাসড়কে বসছে স্বয়ংক্রিয় ক্যামেরা',
            'জাতীয় পরিচয়পত্র সংশোধনে অনলাইনে আবেদনের সুযোগ বাড়ল',
            'নদী ভাঙন রোধে ১২ জেলায় স্থায়ী বাঁধ নির্মাণের পরিকল্পনা',
            'নিরাপদ খাদ্য নিশ্চিতে বাজারে ভ্রাম্যমাণ আদালতের অভিযান',
        ],
        'politics' => [
            'নির্বাচনি রোডম্যাপ নিয়ে সব দলের সঙ্গে সংলাপে বসছে কমিশন',
            'সংস্কার প্রস্তাব নিয়ে দলগুলোর মতামত চাইল ঐকমত্য কমিশন',
            'তৃণমূল পর্যায়ে সংগঠন গোছাতে মাঠে নামছেন নেতারা',
            'সংসদ অধিবেশন শুরু আগামী মাসে, আলোচনায় বাজেট সংশোধন',
            'জোটের আসন বণ্টন নিয়ে আলোচনা চূড়ান্ত পর্যায়ে',
            'রাজনৈতিক সমঝোতায় নাগরিক সমাজের নতুন উদ্যোগ',
        ],
        'economy' => [
            'দেশের বৈদেশিক মুদ্রার রিজার্ভ বেড়েছে',
            'রপ্তানি আয়ে নতুন রেকর্ড, শীর্ষে তৈরি পোশাক খাত',
            'স্বর্ণের দাম ভরিতে কমল দুই হাজার টাকা',
            'শেয়ারবাজারে টানা তৃতীয় দিন সূচকের উত্থান',
            'ক্ষুদ্র উদ্যোক্তাদের জন্য সহজ শর্তে ঋণ দেবে ব্যাংকগুলো',
            'আমদানি ব্যয় কমায় চলতি হিসাবে উদ্বৃত্ত',
            'মূল্যস্ফীতি নিয়ন্ত্রণে নীতি সুদহার অপরিবর্তিত',
        ],
        'international' => [
            'জলবায়ু সম্মেলনে উন্নত দেশগুলোর কাছে নতুন তহবিলের দাবি',
            'বিশ্ববাজারে তেলের দাম ফের কমেছে',
            'মহাকাশে নতুন স্যাটেলাইট পাঠাল একাধিক দেশ',
            'ইউরোপে তীব্র শীত, বিভিন্ন দেশে জরুরি সতর্কতা',
            'আঞ্চলিক বাণিজ্য চুক্তি সইয়ের পথে এশিয়ার পাঁচ দেশ',
            'জাতিসংঘের মানবিক সহায়তা কার্যক্রমে নতুন অর্থায়ন',
            'বিশ্বের বৃহত্তম সৌর বিদ্যুৎকেন্দ্র চালু হলো মরুভূমিতে',
        ],
        'country' => [
            'শনিবার টানা ৯ ঘণ্টা বিদ্যুৎ থাকবে না যেসব এলাকায়',
            'কুয়াশার কারণে ফেরি চলাচল সাময়িক বন্ধ',
            'উত্তরাঞ্চলে জেঁকে বসেছে শীত, বিপাকে খেটে খাওয়া মানুষ',
            'সিলেটে পর্যটকের ভিড়, হোটেলে কক্ষ খালি নেই',
            'আমন ধানের বাম্পার ফলন, খুশি কৃষক',
            'পাহাড়ি ঢলে ক্ষতিগ্রস্তদের মধ্যে ত্রাণ বিতরণ',
            'জেলা শহরে নতুন আধুনিক হাসপাতাল চালু',
        ],
        'sports' => [
            'সিরিজ জয়ের পথে বাংলাদেশ, ব্যাটিং দৃঢ়তায় বড় সংগ্রহ',
            'ঘরোয়া ফুটবল লিগে শীর্ষস্থান ধরে রাখল রাজধানীর ক্লাব',
            'অভিষেকেই সেঞ্চুরি, নতুন তারকার জন্ম',
            'নারী ক্রিকেট দলের নতুন অধিনায়ক ঘোষণা',
            'এশিয়ান গেমসের প্রস্তুতিতে বিদেশে অনুশীলন ক্যাম্প',
            'ফুটবল বিশ্বকাপ বাছাইয়ে আজ গুরুত্বপূর্ণ ম্যাচ',
            'টেনিসে নতুন র‍্যাংকিংয়ে বড় লাফ',
        ],
        'entertainment' => [
            'নতুন সিনেমার শুটিং শুরু, মুক্তি পাবে ঈদে',
            'আন্তর্জাতিক চলচ্চিত্র উৎসবে পুরস্কার পেল দেশের ছবি',
            'ওয়েব সিরিজের দ্বিতীয় সিজনের ঘোষণা',
            'কনসার্টে মাতলেন হাজারো দর্শক',
            'নাটকে ফিরছেন জনপ্রিয় অভিনেত্রী',
            'নতুন গানের মিউজিক ভিডিও প্রকাশ',
            'চলচ্চিত্র পুরস্কারের মনোনয়ন তালিকা প্রকাশ',
        ],
        'religion' => [
            'আজকের নামাজের সময়সূচি',
            'শীতকালে ইবাদতের বিশেষ সুযোগ',
            'মসজিদে শিশুদের জন্য কোরআন শিক্ষার আসর',
            'সদকা ও দানের ফজিলত',
            'পরিবারে সুসম্পর্ক বজায় রাখার শিক্ষা',
        ],
        'jobs' => [
            'বেসরকারি ব্যাংকে একাধিক পদে নিয়োগ, আবেদন অনলাইনে',
            'সরকারি অধিদপ্তরে ২০০ জনের নিয়োগ বিজ্ঞপ্তি',
            'আর্থিক প্রতিষ্ঠানে অভিজ্ঞতা ছাড়াই চাকরির সুযোগ',
            'টেলিকম প্রতিষ্ঠানে নির্বাহী পদে নিয়োগ',
        ],
        'education' => [
            'এসএসসি পরীক্ষার সময়সূচি প্রকাশ',
            'বিশ্ববিদ্যালয় ভর্তি পরীক্ষার আবেদন শুরু',
            'শিক্ষকদের জন্য নতুন প্রশিক্ষণ কর্মসূচি',
            'বৃত্তি পরীক্ষার ফল প্রকাশ আগামী সপ্তাহে',
        ],
        'health' => [
            'শীতে শিশুদের নিউমোনিয়া থেকে সুরক্ষার উপায়',
            'ডেঙ্গু প্রতিরোধে যা জানা জরুরি',
            'নিয়মিত হাঁটার সাতটি উপকারিতা',
            'রক্তচাপ নিয়ন্ত্রণে খাদ্যাভ্যাসে পরিবর্তন',
        ],
        'tech' => [
            'কৃত্রিম বুদ্ধিমত্তায় বদলে যাচ্ছে কাজের ধরন',
            'দেশে ফাইভজি সেবার পরিধি বাড়ছে',
            'স্মার্টফোনের ব্যাটারি ভালো রাখার কৌশল',
            'নতুন অ্যাপে মিলবে সরকারি সেবা',
        ],
        'probash' => [
            'প্রবাসী আয়ে নতুন রেকর্ড',
            'মধ্যপ্রাচ্যে কর্মী পাঠানো বাড়ছে',
            'প্রবাসীদের জন্য বিশেষ সঞ্চয়পত্র চালু',
            'বিদেশে দক্ষ কর্মীর চাহিদা বাড়ছে',
        ],
    ];

    private const EXCERPTS = [
        'সংশ্লিষ্ট কর্মকর্তারা জানিয়েছেন, বিষয়টি নিয়ে সব পর্যায়ে প্রয়োজনীয় পদক্ষেপ নেওয়া হচ্ছে এবং শিগগিরই এর সুফল পাওয়া যাবে বলে আশা করা হচ্ছে।',
        'বিশেষজ্ঞরা বলছেন, সঠিক পরিকল্পনা ও সময়মতো বাস্তবায়ন হলে এ উদ্যোগ সাধারণ মানুষের জীবনে ইতিবাচক প্রভাব ফেলবে।',
        'বৃহস্পতিবার এক সংবাদ সম্মেলনে এসব তথ্য জানানো হয়। সেখানে উপস্থিত ছিলেন সংশ্লিষ্ট বিভাগের ঊর্ধ্বতন কর্মকর্তারা।',
        'স্থানীয় বাসিন্দারা জানান, দীর্ঘদিন ধরে তারা এ দাবি জানিয়ে আসছিলেন। অবশেষে উদ্যোগ নেওয়ায় তারা সন্তোষ প্রকাশ করেছেন।',
    ];

    private const KICKERS = ['বিশ্লেষণ', 'বিশেষ প্রতিবেদন', 'সাক্ষাৎকার', 'মতামত'];

    /** Category pages: slug => label, which demo headlines to use, parent slug. */
    public const CATEGORIES = [
        'latest' => ['label' => 'সর্বশেষ', 'source' => null],
        'national' => ['label' => 'জাতীয়', 'source' => 'national'],
        'politics' => ['label' => 'রাজনীতি', 'source' => 'politics'],
        'economy' => ['label' => 'অর্থনীতি', 'source' => 'economy'],
        'international' => ['label' => 'আন্তর্জাতিক', 'source' => 'international'],
        'country' => ['label' => 'সারাদেশ', 'source' => 'country'],
        'dhaka' => ['label' => 'ঢাকা', 'source' => 'country', 'parent' => 'country'],
        'chattogram' => ['label' => 'চট্টগ্রাম', 'source' => 'country', 'parent' => 'country'],
        'rajshahi' => ['label' => 'রাজশাহী', 'source' => 'country', 'parent' => 'country'],
        'khulna' => ['label' => 'খুলনা', 'source' => 'country', 'parent' => 'country'],
        'barishal' => ['label' => 'বরিশাল', 'source' => 'country', 'parent' => 'country'],
        'sylhet' => ['label' => 'সিলেট', 'source' => 'country', 'parent' => 'country'],
        'rangpur' => ['label' => 'রংপুর', 'source' => 'country', 'parent' => 'country'],
        'mymensingh' => ['label' => 'ময়মনসিংহ', 'source' => 'country', 'parent' => 'country'],
        'sports' => ['label' => 'খেলা', 'source' => 'sports'],
        'entertainment' => ['label' => 'বিনোদন', 'source' => 'entertainment'],
        'jobs' => ['label' => 'চাকরি', 'source' => 'jobs'],
        'religion' => ['label' => 'ইসলাম ও জীবন', 'source' => 'religion'],
        'education' => ['label' => 'শিক্ষাঙ্গন', 'source' => 'education'],
        'health' => ['label' => 'স্বাস্থ্য', 'source' => 'health'],
        'tech' => ['label' => 'বিজ্ঞান ও প্রযুক্তি', 'source' => 'tech'],
        'probash' => ['label' => 'প্রবাস', 'source' => 'probash'],
        'video' => ['label' => 'ভিডিও', 'source' => 'national'],
        'photo' => ['label' => 'ছবি', 'source' => 'country'],
        'opinion' => ['label' => 'মতামত', 'source' => 'politics'],
    ];

    /** Paragraphs that fit the topic, put before the general ones in BODY. */
    private const TOPIC_BODY = [
        'national' => [
            'সরকারের সংশ্লিষ্ট মন্ত্রণালয় সূত্রে জানা গেছে, প্রকল্পের নকশা ও ব্যয়ের হিসাব ইতিমধ্যে চূড়ান্ত হয়েছে। কাজের অগ্রগতি দেখতে একটি আন্তঃমন্ত্রণালয় কমিটি প্রতি মাসে বৈঠক করবে এবং প্রতিবেদন প্রকাশ করবে।',
            'নাগরিকেরা যাতে ঘরে বসেই সেবা ও তথ্য পান, সে জন্য একটি হেল্পলাইন ও ওয়েবসাইট চালু রাখা হবে। অভিযোগ জমা পড়লে তিন কর্মদিবসের মধ্যে জবাব দেওয়ার নির্দেশনা রয়েছে।',
            'নগর পরিকল্পনাবিদেরা মনে করেন, বড় উদ্যোগের পাশাপাশি ছোট ছোট সমস্যার সমাধানেও নজর দিতে হবে। তা না হলে মানুষের দৈনন্দিন ভোগান্তি কমবে না।',
        ],
        'politics' => [
            'দলীয় সূত্র জানায়, কেন্দ্রীয় নেতারা কয়েক দফা বৈঠক করে নিজেদের অবস্থান ঠিক করেছেন। তৃণমূলের মতামতও নেওয়া হয়েছে। আলোচনার মাধ্যমে মতপার্থক্য কমিয়ে আনার পক্ষে মত দিয়েছেন বেশির ভাগ নেতা।',
            'রাজনৈতিক বিশ্লেষকেরা বলছেন, সব পক্ষের অংশগ্রহণ নিশ্চিত করা গেলে আস্থার পরিবেশ তৈরি হবে। এ জন্য নিয়মিত সংলাপ ও পরস্পরের প্রতি সহনশীলতা দরকার।',
            'আগামী সপ্তাহে আরও এক দফা বৈঠক হওয়ার কথা রয়েছে। সেখানে লিখিত প্রস্তাব তুলে ধরা হবে। বৈঠক শেষে যৌথ সংবাদ সম্মেলনে সিদ্ধান্ত জানানো হবে বলে আশা করা হচ্ছে।',
        ],
        'economy' => [
            'ব্যাংক ও আর্থিক খাতের কর্মকর্তারা বলছেন, গত কয়েক মাসে বাজারে স্থিতি ফিরতে শুরু করেছে। লেনদেন বেড়েছে, উদ্যোক্তারাও নতুন বিনিয়োগের পরিকল্পনা করছেন।',
            'ব্যবসায়ী সংগঠনের নেতারা জানান, জ্বালানির সরবরাহ ও বন্দরের সেবা স্বাভাবিক থাকলে এ ধারা ধরে রাখা সম্ভব। তারা কর কাঠামো সহজ করা এবং ঋণের সুদ সহনীয় রাখার দাবি জানিয়েছেন।',
            'অর্থনীতিবিদদের মতে, সূচকের উন্নতি তখনই অর্থবহ হবে, যখন নিত্যপণ্যের বাজারে তার প্রভাব পড়বে। সাধারণ ক্রেতার স্বস্তিই হওয়া উচিত নীতির মূল লক্ষ্য।',
        ],
        'international' => [
            'আন্তর্জাতিক সংস্থাগুলো পরিস্থিতির ওপর নজর রাখছে। কূটনীতিকেরা বলছেন, একক কোনো দেশের পক্ষে এ সংকটের সমাধান সম্ভব নয়, দরকার সমন্বিত উদ্যোগ ও দীর্ঘমেয়াদি প্রতিশ্রুতি।',
            'বিভিন্ন দেশের প্রতিনিধিরা আলোচনায় অংশ নিয়ে নিজেদের অবস্থান তুলে ধরেন। উন্নয়নশীল দেশগুলো প্রযুক্তি ও অর্থায়নে ন্যায্য অংশীদারত্ব চেয়েছে।',
            'বিশ্লেষকদের ধারণা, এর প্রভাব দক্ষিণ এশিয়ার বাজার ও বাণিজ্যেও পড়বে। বাংলাদেশকে আগেভাগে প্রস্তুতি নেওয়ার পরামর্শ দিয়েছেন তারা।',
        ],
        'country' => [
            'উপজেলা প্রশাসন জানিয়েছে, ক্ষতিগ্রস্ত ও সুবিধাভোগীদের তালিকা তৈরির কাজ চলছে। ইউনিয়ন পরিষদের মাধ্যমে তথ্য যাচাই করা হবে, যাতে প্রকৃত মানুষ বাদ না পড়েন।',
            'এলাকার কৃষক ও ব্যবসায়ীরা বলছেন, যোগাযোগব্যবস্থা ভালো হলে পণ্য পরিবহনের খরচ কমবে। স্থানীয় বাজারে ন্যায্য দাম পাওয়াও সহজ হবে।',
            'স্থানীয় এক স্কুলশিক্ষক বলেন, এলাকার তরুণেরা স্বেচ্ছায় কাজে হাত লাগিয়েছেন। সবাই মিলে এগিয়ে এলে ছোট এলাকার বড় সমস্যাও সমাধান করা যায়।',
        ],
        'sports' => [
            'ম্যাচের শুরু থেকেই দল ছিল আত্মবিশ্বাসী। কোচ জানান, অনুশীলনে যে পরিকল্পনা করা হয়েছিল, খেলোয়াড়েরা মাঠে তার বেশির ভাগই কাজে লাগাতে পেরেছেন।',
            'অধিনায়ক বলেন, দলের তরুণদের পারফরম্যান্স সবচেয়ে বড় পাওয়া। চাপের মুহূর্তে তারা মাথা ঠান্ডা রেখে খেলেছেন। সামনের ম্যাচেও এ ছন্দ ধরে রাখতে চান তারা।',
            'গ্যালারিতে দর্শকের উপস্থিতি ছিল চোখে পড়ার মতো। ম্যাচ শেষে সমর্থকেরা পতাকা হাতে উল্লাস করেন। পরের ম্যাচের টিকিট বিক্রি শুরু হবে আগামী সপ্তাহে।',
        ],
        'entertainment' => [
            'নির্মাতা জানান, গল্প বাছাই থেকে শুরু করে দৃশ্যধারণ, সব জায়গায় দর্শকের রুচির কথা মাথায় রাখা হয়েছে। শিল্পীরাও চরিত্রের জন্য দীর্ঘ প্রস্তুতি নিয়েছেন।',
            'সামাজিক যোগাযোগমাধ্যমে এরই মধ্যে আলোচনা শুরু হয়েছে। ভক্তরা বলছেন, দেশীয় গল্পে এমন আয়োজন আরও বেশি দেখতে চান তারা।',
            'সংশ্লিষ্টরা মনে করেন, ভালো কাজ হলে দর্শক আবার প্রেক্ষাগৃহ ও মঞ্চে ফিরবেন। এ জন্য প্রচার ও পরিবেশনায় পেশাদারত্ব বাড়ানোর পরামর্শ তাদের।',
        ],
        'religion' => [
            'আলেমরা বলেন, ধর্মের মূল শিক্ষা হলো মানুষের কল্যাণ, সততা ও সংযম। দৈনন্দিন জীবনের ছোট ছোট কাজেও এ শিক্ষার চর্চা করা যায়।',
            'পরিবার থেকেই নৈতিক শিক্ষার শুরু হওয়া উচিত বলে মনে করেন তারা। বড়দের আচরণ দেখেই শিশুরা সবচেয়ে বেশি শেখে।',
            'প্রতিবেশীর খোঁজ নেওয়া, অসহায়ের পাশে দাঁড়ানো এবং কথা দিয়ে কথা রাখার মতো গুণ সমাজে পারস্পরিক আস্থা বাড়ায়।',
        ],
        'education' => [
            'শিক্ষকেরা জানান, মুখস্থনির্ভর পড়ার বদলে হাতে-কলমে শেখার ওপর জোর দেওয়া হচ্ছে। এতে শিক্ষার্থীদের আগ্রহ ও শ্রেণিকক্ষে উপস্থিতি দুটোই বাড়ছে।',
            'অভিভাবকেরা পাঠদানের মান ও ব্যয়ের মধ্যে ভারসাম্য চান। গ্রামের প্রতিষ্ঠানগুলোতে ল্যাব ও গ্রন্থাগারের সুবিধা বাড়ানোর দাবিও তাদের।',
            'শিক্ষাবিদেরা বলছেন, শিক্ষক প্রশিক্ষণে বিনিয়োগ না বাড়ালে কোনো পরিবর্তনই স্থায়ী হবে না।',
        ],
        'health' => [
            'চিকিৎসকেরা বলছেন, উপসর্গ দেখা দিলে দেরি না করে নিকটস্থ স্বাস্থ্যকেন্দ্রে যাওয়া উচিত। নিজে থেকে ওষুধ খেলে জটিলতা বাড়তে পারে।',
            'পর্যাপ্ত পানি পান, সুষম খাবার, নিয়মিত হাঁটা ও পরিমিত ঘুম শরীরের রোগ প্রতিরোধক্ষমতা ধরে রাখতে সাহায্য করে। শিশু ও বয়স্কদের দিকে বাড়তি নজর দিতে হবে।',
            'হাসপাতালগুলোতে বাড়তি শয্যা ও জনবল রাখার প্রস্তুতি নেওয়া হয়েছে। সচেতনতা বাড়াতে স্কুল ও পাড়া-মহল্লায় প্রচার চালানো হবে।',
        ],
        'tech' => [
            'উদ্ভাবকেরা জানান, প্রযুক্তিটি সহজ ও কম খরচে ব্যবহার করার মতো করে তৈরি করা হয়েছে। পরীক্ষামূলক ব্যবহারে ভালো ফল পাওয়া গেছে।',
            'তথ্যপ্রযুক্তি বিশেষজ্ঞরা ব্যবহারকারীর তথ্যের নিরাপত্তার ওপর জোর দিয়েছেন। শক্তিশালী পাসওয়ার্ড ও নিয়মিত সফটওয়্যার হালনাগাদের পরামর্শ তাদের।',
            'তরুণ উদ্যোক্তারা বলছেন, প্রশিক্ষণ ও প্রাথমিক পুঁজির সুযোগ বাড়লে দেশেই বিশ্বমানের পণ্য তৈরি করা সম্ভব।',
        ],
        'probash' => [
            'প্রবাসীরা জানান, দীর্ঘদিন ধরে তারা সহজ ও দ্রুত সেবার অপেক্ষায় ছিলেন। দূতাবাসের কর্মকর্তারা নিয়মিত গণশুনানি করার আশ্বাস দিয়েছেন।',
            'বিদেশে যাওয়ার আগে ভাষা ও কারিগরি প্রশিক্ষণ নিলে ভালো বেতনের কাজ পাওয়া সহজ হয়। দালালের বদলে বৈধ পথে যাওয়ার পরামর্শ দিয়েছেন সংশ্লিষ্টরা।',
            'প্রবাসী সংগঠনগুলো নতুন প্রজন্মকে বাংলা ভাষা ও সংস্কৃতির সঙ্গে যুক্ত রাখতে সাপ্তাহিক পাঠশালা ও উৎসবের আয়োজন করছে।',
        ],
    ];

    private const BODY = [
        'বিষয়টি নিয়ে দীর্ঘদিন ধরেই আলোচনা চলছিল। সংশ্লিষ্ট মহল বলছে, এবার বাস্তব পদক্ষেপ নেওয়ায় সাধারণ মানুষ এর সুফল পাবেন। প্রাথমিকভাবে কয়েকটি এলাকায় কার্যক্রম শুরু হবে, পরে ধাপে ধাপে তা সারা দেশে ছড়িয়ে দেওয়া হবে।',
        'বৃহস্পতিবার এক সংবাদ সম্মেলনে দায়িত্বপ্রাপ্ত কর্মকর্তারা জানান, পরিকল্পনা অনুযায়ী কাজ এগোচ্ছে। নির্ধারিত সময়ের মধ্যেই প্রথম ধাপের কাজ শেষ করার লক্ষ্য নিয়ে তারা মাঠে কাজ করছেন।',
        'স্থানীয় বাসিন্দাদের অনেকে এ উদ্যোগকে স্বাগত জানিয়েছেন। তাদের মতে, আগে এ ধরনের সমস্যায় দীর্ঘ সময় ভোগান্তি পোহাতে হতো। নতুন ব্যবস্থায় সময় ও খরচ দুটোই কমবে বলে আশা করছেন তারা।',
        'তবে বিশেষজ্ঞদের কেউ কেউ বলছেন, শুধু উদ্যোগ নিলেই হবে না, নিয়মিত তদারকিও জরুরি। সঠিক নজরদারি না থাকলে ভালো পরিকল্পনাও কাঙ্ক্ষিত ফল দেয় না। এজন্য স্বচ্ছতা ও জবাবদিহি নিশ্চিত করার তাগিদ দিয়েছেন তারা।',
        'এ বিষয়ে জানতে চাইলে সংশ্লিষ্ট বিভাগের একজন ঊর্ধ্বতন কর্মকর্তা বলেন, আমরা সবার মতামত নিয়েই কাজ করছি। কোথাও কোনো সমস্যা দেখা দিলে দ্রুত সমাধানের ব্যবস্থা রাখা হয়েছে।',
        'উল্লেখ্য, গত বছরও একই ধরনের একটি উদ্যোগ নেওয়া হয়েছিল। সেখান থেকে পাওয়া অভিজ্ঞতা কাজে লাগিয়ে এবারের পরিকল্পনা সাজানো হয়েছে বলে জানিয়েছে কর্তৃপক্ষ।',
    ];

    public static function home(): array
    {
        return (new self)->build();
    }

    /**
     * Demo ids encode the headline: (category number + 1) * 1000 + index,
     * so the same story has the same id on every page.
     */
    public static function article(int $id): ?array
    {
        $keys = array_keys(self::HEADLINES);
        $category = $keys[intdiv($id, 1000) - 1] ?? null;
        if (! $category || $id % 1000 > 200) {
            return null;
        }

        $demo = new self;
        $index = $id % 1000;
        $article = $demo->item($category, $index);

        return [
            'article' => [
                ...$article,
                'author' => 'নিজস্ব প্রতিবেদক',
                'caption' => 'ছবি: সংগৃহীত',
                'tags' => [$article['category'], 'বাংলাদেশ', 'সর্বশেষ'],
                'body' => self::story($category, $index),
            ],
            'related' => $demo->many($category, 4, $index + 1),
            'readMore' => $demo->mix(5, $index + 2),
            'latest' => $demo->mix(10),
            'popular' => $demo->mix(10, 3),
        ];
    }

    /** Latest / most-read lists for page sidebars. */
    public static function sidebar(): array
    {
        $demo = new self;

        return ['latest' => $demo->mix(10), 'popular' => $demo->mix(10, 3)];
    }

    /** Every demo headline once (admin news list). */
    public static function all(): array
    {
        return self::search('');
    }

    /** Category slug => label for the main categories (no divisions). */
    public static function mainCategories(): array
    {
        return collect(self::CATEGORIES)
            ->reject(fn ($c, $slug) => isset($c['parent']) || $slug === 'jobs')
            ->map(fn ($c) => $c['label'])
            ->all();
    }

    /** Every demo headline once, whose title or category contains the query. */
    public static function search(string $q): array
    {
        $demo = new self;

        return collect(self::HEADLINES)
            ->flatMap(fn ($headlines, $category) => collect($headlines)->keys()->map(fn ($i) => $demo->item($category, $i)))
            ->filter(fn ($item) => mb_stripos($item['title'], $q) !== false || mb_stripos($item['category'], $q) !== false)
            ->values()
            ->all();
    }

    /** News published on one day (demo: a different mix per date). */
    public static function archive(\Carbon\CarbonInterface $date): array
    {
        $demo = new self;

        return collect($demo->mix(14, $date->dayOfYear % 7))
            ->map(function ($item, $i) use ($date) {
                $published = $date->copy()->setTime(22, 0)->subMinutes($i * 53);

                return [...$item, 'time' => Bangla::dateTime($published), 'date' => Bangla::date($published)];
            })
            ->all();
    }

    /** Full demo text of one story: opening, topic paragraphs, then general ones. */
    public static function story(string $category, int $index): array
    {
        $title = self::HEADLINES[$category][$index % count(self::HEADLINES[$category])];
        $topic = self::TOPIC_BODY[$category] ?? [];
        $turn = fn (array $list) => $list ? [...array_slice($list, $index % count($list)), ...array_slice($list, 0, $index % count($list))] : [];

        return [$title.'। '.self::EXCERPTS[$index % count(self::EXCERPTS)], ...$turn($topic), ...$turn(self::BODY)];
    }

    /** The same text by article id. */
    public static function body(int $id): array
    {
        return self::article($id)['article']['body'] ?? self::BODY;
    }

    /**
     * E-paper page layouts on a six-column grid. Each box is
     * [first column, columns, y, height, style]; EpaperPage.jsx typesets it.
     * Style: head (headline size), photo [first text column, columns, min height],
     * top (photo above the headline), quote (column with a pull quote), tint, center.
     */
    private const EPAPER_LAYOUTS = [
        'front' => [
            [0, 4, 272, 520, ['head' => 56, 'center' => true, 'photo' => [1, 2, 230], 'quote' => 3]],
            [4, 2, 272, 520, ['head' => 35, 'photo' => [0, 2, 170], 'kicker' => true]],
            [0, 1, 816, 470, ['head' => 25, 'kicker' => true]],
            [1, 3, 816, 470, ['head' => 34, 'top' => true, 'center' => true, 'photo' => [0, 3, 250]]],
            [4, 1, 816, 470, ['head' => 24, 'photo' => [0, 1, 100]]],
            [5, 1, 816, 470, ['head' => 24, 'tint' => 'cream']],
            [0, 2, 1310, 450, ['head' => 31, 'photo' => [1, 1, 130]]],
            [2, 2, 1310, 450, ['head' => 31, 'tint' => 'blue', 'photo' => [0, 1, 130]]],
            [4, 2, 1310, 450, ['head' => 31, 'top' => true, 'photo' => [0, 2, 170]]],
        ],
        'a' => [
            [0, 4, 150, 560, ['head' => 50, 'photo' => [0, 2, 250], 'quote' => 3]],
            [4, 2, 150, 560, ['head' => 33, 'top' => true, 'photo' => [0, 2, 200]]],
            [0, 2, 734, 490, ['head' => 30, 'photo' => [1, 1, 130], 'kicker' => true]],
            [2, 2, 734, 490, ['head' => 30, 'tint' => 'blue', 'photo' => [0, 1, 130]]],
            [4, 2, 734, 490, ['head' => 30, 'photo' => [0, 2, 150]]],
            [0, 3, 1248, 512, ['head' => 36, 'top' => true, 'center' => true, 'photo' => [0, 3, 230]]],
            [3, 3, 1248, 512, ['head' => 36, 'tint' => 'cream', 'photo' => [1, 1, 130]]],
        ],
        'b' => [
            [2, 4, 150, 560, ['head' => 50, 'center' => true, 'top' => true, 'photo' => [0, 4, 270]]],
            [0, 2, 150, 560, ['head' => 32, 'photo' => [0, 1, 140], 'kicker' => true]],
            [0, 3, 734, 490, ['head' => 36, 'photo' => [1, 2, 190]]],
            [3, 1, 734, 490, ['head' => 24, 'tint' => 'cream']],
            [4, 2, 734, 490, ['head' => 30, 'top' => true, 'photo' => [0, 2, 180]]],
            [0, 4, 1248, 512, ['head' => 42, 'photo' => [2, 2, 220], 'quote' => 1]],
            [4, 2, 1248, 512, ['head' => 30, 'tint' => 'blue', 'photo' => [0, 2, 150]]],
        ],
    ];

    /**
     * E-paper edition of one day. Each page has news regions (x, y, w, h on a
     * 1200 × 1800 page) linked to site articles. A real edition sets `image`
     * to the scanned page and stores the regions the same way.
     */
    public static function epaper(\Carbon\CarbonInterface $date): array
    {
        // No story appears twice: the counts per category stay within HEADLINES
        $pages = [
            ['প্রথম পাতা', 'front', ['national', 'politics', 'economy', 'country', 'health', 'education', 'national', 'international', 'national']],
            ['রাজনীতি', 'a', ['politics', 'politics', 'politics', 'national', 'politics', 'politics', 'national']],
            ['অর্থনীতি', 'b', ['economy', 'economy', 'economy', 'probash', 'economy', 'economy', 'economy']],
            ['বিশ্ব', 'a', ['international', 'international', 'international', 'international', 'probash', 'international', 'international']],
            ['সারাদেশ', 'b', ['country', 'country', 'country', 'health', 'country', 'country', 'country']],
            ['বিনোদন', 'a', array_fill(0, 7, 'entertainment')],
            ['খেলা', 'b', array_fill(0, 7, 'sports')],
            ['শেষের পাতা', 'a', ['national', 'national', 'religion', 'education', 'health', 'tech', 'national']],
        ];

        $demo = new self;
        $next = [];

        $result = collect($pages)->map(function ($p, $i) use ($demo, $date, &$next) {
            [$label, $layout, $categories] = $p;

            $regions = collect(self::EPAPER_LAYOUTS[$layout])->map(function ($box, $n) use ($demo, $categories, $date, &$next) {
                $category = $categories[$n];
                $next[$category] = ($next[$category] ?? -1) + 1;
                $index = ($date->dayOfYear + $next[$category]) % count(self::HEADLINES[$category]);
                [$column, $span, $y, $h, $style] = $box;

                return [
                    // Six columns of 172 with gaps of 18, inside margins of 39
                    'x' => 39 + $column * 190, 'y' => $y, 'w' => $span * 190 - 18, 'h' => $h,
                    'columns' => $span, 'style' => $style,
                    'article' => [
                        ...$demo->item($category, $index),
                        'kicker' => self::CATEGORIES[$category]['label'],
                        'author' => 'নিজস্ব প্রতিবেদক',
                        'body' => self::story($category, $index),
                    ],
                ];
            })->all();

            return ['number' => $i + 1, 'label' => $label, 'image' => null, 'regions' => $regions];
        })->all();

        // Small "inside" boxes beside the name on the front page
        $result[0]['teasers'] = collect([6, 5])->map(fn ($i) => [
            'label' => $result[$i]['label'],
            'page' => $i + 1,
            'title' => $result[$i]['regions'][0]['article']['title'],
            'image' => $result[$i]['regions'][0]['article']['image'],
        ])->all();

        return $result;
    }

    /** News list for a category page. */
    public static function category(string $slug): ?array
    {
        $category = self::CATEGORIES[$slug] ?? null;
        if (! $category) {
            return null;
        }

        $demo = new self;
        $items = $category['source'] ? $demo->many($category['source'], 21) : $demo->mix(21);
        $parent = $category['parent'] ?? null;

        // Sub-categories of the parent (e.g. divisions under সারাদেশ)
        $familySlug = $parent ?? $slug;
        $children = collect(self::CATEGORIES)
            ->filter(fn ($c) => ($c['parent'] ?? null) === $familySlug)
            ->map(fn ($c, $s) => ['label' => $c['label'], 'url' => route('category.show', $s), 'slug' => $s])
            ->values();

        return [
            'category' => [
                'slug' => $slug,
                'label' => $category['label'],
                'parent' => $parent ? ['label' => self::CATEGORIES[$parent]['label'], 'url' => route('category.show', $parent)] : null,
                'children' => $children,
            ],
            'items' => $items,
            'latest' => $demo->mix(10),
            'popular' => $demo->mix(10, 3),
        ];
    }

    private function build(): array
    {
        return [
            'trending' => ['শীত', 'ডেঙ্গু', 'স্বর্ণের দাম', 'বিদ্যুৎ', 'রপ্তানি', 'ক্রিকেট', 'নির্বাচন', 'শিক্ষা'],
            'lead' => [
                'main' => $this->item('national', 0),
                'headlines' => [$this->item('country', 1), $this->item('health', 1), $this->item('international', 4)],
                'cards' => [
                    $this->item('country', 0), $this->item('national', 4), $this->item('economy', 0),
                    $this->item('international', 3), $this->item('international', 6), $this->item('international', 1),
                ],
            ],
            'slider' => $this->many('national', 4, 1),
            'latest' => $this->mix(10),
            'popular' => $this->mix(10, 3),
            'national' => $this->many('national', 7),
            'international' => $this->many('international', 8, 0, true),
            'politics' => $this->many('politics', 5),
            'country' => $this->many('country', 6),
            'economy' => $this->many('economy', 7),
            'sports' => $this->many('sports', 7),
            'religion' => $this->many('religion', 5),
            'entertainment' => $this->many('entertainment', 7),
            'videos' => $this->many('national', 6, 2),
            'quad' => [
                ['title' => 'শিক্ষাঙ্গন', 'url' => route('category.show', 'education'), 'items' => $this->many('education', 4)],
                ['title' => 'স্বাস্থ্য', 'url' => route('category.show', 'health'), 'items' => $this->many('health', 4)],
                ['title' => 'বিজ্ঞান ও প্রযুক্তি', 'url' => route('category.show', 'tech'), 'items' => $this->many('tech', 4)],
                ['title' => 'প্রবাস', 'url' => route('category.show', 'probash'), 'items' => $this->many('probash', 4)],
            ],
        ];
    }

    private function many(string $category, int $count, int $offset = 0, bool $withKicker = false): array
    {
        $items = [];
        for ($i = 0; $i < $count; $i++) {
            $items[] = $this->item($category, $i + $offset, $withKicker && $i >= 4);
        }

        return $items;
    }

    private function mix(int $count, int $offset = 0): array
    {
        $categories = ['national', 'country', 'politics', 'economy', 'international', 'sports', 'entertainment'];
        $items = [];
        for ($i = 0; $i < $count; $i++) {
            $items[] = $this->item($categories[($i + $offset) % count($categories)], $i + $offset);
        }

        return $items;
    }

    private function item(string $category, int $index, bool $withKicker = false): array
    {
        $headlines = self::HEADLINES[$category];
        $number = array_search($category, array_keys(self::HEADLINES), true);
        $id = ($number + 1) * 1000 + $index;
        $published = now()->subMinutes($index * 41 + $number * 13 + 5);

        return [
            'id' => $id,
            'title' => $headlines[$index % count($headlines)],
            'excerpt' => self::EXCERPTS[$id % count(self::EXCERPTS)],
            'kicker' => $withKicker ? self::KICKERS[$id % count(self::KICKERS)] : null,
            'image' => "https://picsum.photos/seed/{$category}{$index}/800/500",
            'url' => route('article.show', $id),
            'category' => self::CATEGORIES[$category]['label'],
            'category_url' => route('category.show', $category),
            'time' => Bangla::dateTime($published),
            'date' => Bangla::date($published),
        ];
    }
}
