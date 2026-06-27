import { PublicProfile, CommunityGroup, Comment, GroupPost, DailyLogs, JournalEntries, WorkoutLog, CustomRecipe, CommunityShort, Meal } from "./types";

const generateLast7Days = () => {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  });
};

// FIX: Corrected the type of MOCK_MEAL to align with the Meal interface.
// The 'instructions' property was an array `[]` but is defined as a `string` in `types.ts`.
// It has been changed to an empty string `''`.
const MOCK_MEAL: Meal = {
  name: 'Logged Meal',
  description: 'A healthy meal.',
  calories: 400,
  protein: 30,
  carbs: 40,
  fats: 15,
  ingredients: [],
  instructions: ''
};

export const mockGroups: CommunityGroup[] = [
  {
    id: 'group-keto',
    name: 'Keto Warriors',
    description: 'A place to share keto recipes, progress, and support each other on the ketogenic journey.',
    icon: '🥑',
    memberIds: ['user-001', 'user-003'],
    posts: [
      {
        id: 'p-1',
        authorId: 'user-001',
        authorName: 'Alex Fitness',
        authorPicture: 'https://i.pravatar.cc/150?u=alex',
        content: 'Just finished my first week of keto and feeling great! The initial "keto flu" was tough but I pushed through. Any tips for staying creative with meals?',
        timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        likes: 15,
        comments: [
          {id: 'c-g-1', authorName: 'Cardio King', text: 'Bulletproof coffee is your best friend in the morning!', timestamp: new Date().toISOString()}
        ]
      }
    ]
  },
  {
    id: 'group-yoga',
    name: 'Yoga & Mindfulness',
    description: 'Find your flow. Share yoga poses, meditation tips, and moments of peace.',
    icon: '🧘',
    memberIds: ['user-002', 'user-004'],
    posts: [
      {
        id: 'p-2',
        authorId: 'user-002',
        authorName: 'Healthy Maria',
        authorPicture: 'https://i.pravatar.cc/150?u=maria',
        content: 'Loved my morning vinyasa flow today. It really sets a positive tone for the rest of the day. What are your favorite morning routines?',
        timestamp: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        likes: 22,
        comments: []
      }
    ]
  },
  {
    id: 'group-hiit',
    name: 'HIIT Enthusiasts',
    description: 'For everyone who loves high-intensity interval training. Share workouts, PBs, and sweat!',
    icon: '⚡',
    memberIds: ['user-001', 'user-003'],
    posts: []
  }
];


export const mockCommunityUsers: PublicProfile[] = [
  {
    userId: 'user-001',
    name: 'Alex Fitness',
    profilePicture: 'https://i.pravatar.cc/150?u=alex',
    shorts: [
      {
        id: 'short-101',
        creatorName: 'Alex Fitness',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        caption: 'Crushing my morning workout! #fitness #motivation',
        likes: 152,
        dislikes: 3,
        comments: [
          { id: 'c-1', authorName: 'Sarah Gains', text: 'Great form!', timestamp: new Date().toISOString() },
          { id: 'c-2', authorName: 'Ben Carter', text: 'Keep it up!', timestamp: new Date().toISOString() },
        ],
        category: 'workout',
        isCommentingEnabled: true,
        isLikingEnabled: true,
      },
    ],
    recipes: [
      {
        id: 'recipe-101',
        name: 'Alex\'s Power Smoothie',
        category: 'Breakfast',
        ingredients: '1 scoop protein powder\n1 banana\n1 cup almond milk\n1 tbsp peanut butter',
        instructions: 'Blend all ingredients until smooth.',
      },
    ],
    workouts: [
      { id: 'wl-101', date: generateLast7Days()[0], workoutTitle: 'Full Body Strength', duration: '45 mins' },
      { id: 'wl-102', date: generateLast7Days()[1], workoutTitle: 'Morning Run', duration: '30 mins' },
      { id: 'wl-103', date: generateLast7Days()[2], workoutTitle: 'Full Body Strength', duration: '45 mins' },
      { id: 'wl-104', date: generateLast7Days()[3], workoutTitle: 'Rest Day', duration: '0 mins' },
      { id: 'wl-105', date: generateLast7Days()[4], workoutTitle: 'Full Body Strength', duration: '45 mins' },
      { id: 'wl-106', date: generateLast7Days()[5], workoutTitle: 'HIIT Cardio', duration: '20 mins' },
      { id: 'wl-107', date: generateLast7Days()[6], workoutTitle: 'Full Body Strength', duration: '45 mins' },
    ],
    // High consistency
    dailyLogs: generateLast7Days().reduce((acc, date) => {
        acc[date] = [MOCK_MEAL, MOCK_MEAL, MOCK_MEAL];
        return acc;
    }, {} as PublicProfile['dailyLogs']),
    journalEntries: generateLast7Days().reduce((acc, date) => {
        acc[date] = { waterIntake: 8 };
        return acc;
    }, {} as PublicProfile['journalEntries']),
    joinedGroupIds: ['group-keto', 'group-hiit'],
  },
  {
    userId: 'user-002',
    name: 'Healthy Maria',
    profilePicture: 'https://i.pravatar.cc/150?u=maria',
    shorts: [
      {
        id: 'short-201',
        creatorName: 'Healthy Maria',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        caption: 'My favorite quick & healthy lunch idea! 🥗 #cleaneating #recipe',
        likes: 289,
        dislikes: 1,
        linkedRecipeId: 'recipe-201',
        comments: [
            { id: 'c-3', authorName: 'Alex Fitness', text: 'Looks delicious!', timestamp: new Date().toISOString() },
            { id: 'c-4', authorName: 'Wellness Wendy', text: 'I have to try this!', timestamp: new Date().toISOString() },
            { id: 'c-5', authorName: 'Cardio King', text: 'Yum!', timestamp: new Date().toISOString() },
        ],
        category: 'recipe',
        isCommentingEnabled: true,
        isLikingEnabled: true,
      },
    ],
    recipes: [
      {
        id: 'recipe-201',
        name: 'Quick Quinoa Salad',
        category: 'Lunch',
        ingredients: '1 cup cooked quinoa\n1/2 cup chickpeas\n1/4 cup feta cheese\nLemon vinaigrette',
        instructions: 'Mix all ingredients in a bowl and serve.',
      },
      {
        id: 'recipe-202',
        name: 'Green Detox Smoothie',
        category: 'Breakfast',
        ingredients: '1 cup spinach\n1/2 avocado\n1/2 green apple\n1 cup water',
        instructions: 'Blend until smooth.',
      }
    ],
    workouts: [
        { id: 'wl-201', date: generateLast7Days()[1], workoutTitle: 'Yoga Flow', duration: '30 mins' },
        { id: 'wl-202', date: generateLast7Days()[4], workoutTitle: 'Yoga Flow', duration: '30 mins' },
    ],
    // Low consistency
    dailyLogs: {
        [generateLast7Days()[1]]: [MOCK_MEAL],
        [generateLast7Days()[3]]: [MOCK_MEAL, MOCK_MEAL],
    },
    journalEntries: {},
    joinedGroupIds: ['group-yoga'],
  },
   {
    userId: 'user-003',
    name: 'Cardio King',
    profilePicture: 'https://i.pravatar.cc/150?u=king',
    shorts: [],
    recipes: [],
    workouts: [
      { id: 'wl-301', date: generateLast7Days()[0], workoutTitle: 'HIIT Cardio Blast', duration: '20 mins' },
      { id: 'wl-302', date: generateLast7Days()[1], workoutTitle: 'Long Distance Cycle', duration: '90 mins' },
      { id: 'wl-303', date: generateLast7Days()[2], workoutTitle: 'HIIT Cardio Blast', duration: '20 mins' },
      { id: 'wl-304', date: generateLast7Days()[3], workoutTitle: 'Long Distance Cycle', duration: '90 mins' },
      { id: 'wl-305', date: generateLast7Days()[4], workoutTitle: 'HIIT Cardio Blast', duration: '20 mins' },
      { id: 'wl-306', date: generateLast7Days()[5], workoutTitle: 'Long Distance Cycle', duration: '90 mins' },
      { id: 'wl-307', date: generateLast7Days()[6], workoutTitle: 'HIIT Cardio Blast', duration: '20 mins' },
    ],
    // Medium consistency
    dailyLogs: {
        [generateLast7Days()[0]]: [MOCK_MEAL, MOCK_MEAL],
        [generateLast7Days()[1]]: [MOCK_MEAL, MOCK_MEAL],
        [generateLast7Days()[2]]: [MOCK_MEAL, MOCK_MEAL],
        [generateLast7Days()[4]]: [MOCK_MEAL, MOCK_MEAL],
        [generateLast7Days()[5]]: [MOCK_MEAL, MOCK_MEAL],
    },
    journalEntries: generateLast7Days().reduce((acc, date) => {
        acc[date] = { waterIntake: 10 };
        return acc;
    }, {} as PublicProfile['journalEntries']),
    joinedGroupIds: ['group-keto', 'group-hiit'],
  },
   {
    userId: 'user-004',
    name: 'Wellness Wendy',
    profilePicture: 'https://i.pravatar.cc/150?u=wendy',
    shorts: [
       {
        id: 'short-401',
        creatorName: 'Wellness Wendy',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        caption: 'My morning meditation routine 🙏 #wellness #mindfulness',
        likes: 450,
        dislikes: 0,
        comments: [
            { id: 'c-6', authorName: 'Healthy Maria', text: 'So calming!', timestamp: new Date().toISOString() },
        ],
        category: 'general',
        isCommentingEnabled: true,
        isLikingEnabled: true,
      },
    ],
    recipes: [],
    workouts: [],
    // Low consistency
    dailyLogs: {},
    journalEntries: {},
    joinedGroupIds: ['group-yoga'],
  },
];