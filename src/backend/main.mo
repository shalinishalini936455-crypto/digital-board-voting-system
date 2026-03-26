import Map "mo:core/Map";
import List "mo:core/List";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";

actor {
  type NoticeId = Nat;

  type Category = {
    #exam;
    #event;
    #urgent;
    #general;
  };

  module Category {
    public func toText(category : Category) : Text {
      switch (category) {
        case (#exam) { "Exam" };
        case (#event) { "Event" };
        case (#urgent) { "Urgent" };
        case (#general) { "General" };
      };
    };
  };

  type Notice = {
    id : NoticeId;
    title : Text;
    description : Text;
    category : Category;
    createdAt : Int;
    imageUrl : ?Text;
    authorName : Text;
    isActive : Bool;
  };

  module Notice {
    public func compareByCreatedAt(n1 : Notice, n2 : Notice) : Order.Order {
      Int.compare(n2.createdAt, n1.createdAt);
    };
  };

  public type DashboardStats = {
    totalNotices : Nat;
    activeNotices : Nat;
    noticesByCategory : [(Category, Nat)];
  };

  public type UserProfile = {
    name : Text;
  };

  var nextId = 1;
  let notices = Map.empty<NoticeId, Notice>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let seedNotices = [
    {
      title = "Welcome to Digital Notice Board";
      description = "This is a sample general notice to get started.";
      category = #general;
      authorName = "Admin";
      isActive = true;
      imageUrl = null;
    },
    {
      title = "Exam Schedule Released";
      description = "Check the exams section for the latest schedule.";
      category = #exam;
      authorName = "Exam Office";
      isActive = true;
      imageUrl = null;
    },
    {
      title = "Urgent Maintenance Work";
      description = "Planned maintenance work will occur this weekend.";
      category = #urgent;
      authorName = "Admin";
      isActive = true;
      imageUrl = null;
    },
    {
      title = "Upcoming Event: Tech Fest";
      description = "Join the annual tech festival next month!";
      category = #event;
      authorName = "Events Team";
      isActive = true;
      imageUrl = null;
    },
    {
      title = "New Course Available";
      description = "A new AI course has been added to the curriculum.";
      category = #general;
      authorName = "Admin";
      isActive = true;
      imageUrl = null;
    },
    {
      title = "Exam Postponed";
      description = "Tomorrow's exam has been postponed due to weather conditions.";
      category = #exam;
      authorName = "Exam Office";
      isActive = true;
      imageUrl = null;
    },
  ];

  public type NoticeInput = {
    title : Text;
    description : Text;
    category : Category;
    authorName : Text;
    imageUrl : ?Text;
  };

  let accessControlState = AccessControl.initState();
  include MixinStorage();
  include MixinAuthorization(accessControlState);

  // Seed data initialization
  system func preupgrade() {};
  system func postupgrade() {
    for (notice in seedNotices.values()) {
      let newNotice : Notice = {
        id = nextId;
        title = notice.title;
        description = notice.description;
        category = notice.category;
        createdAt = Time.now();
        imageUrl = notice.imageUrl;
        authorName = notice.authorName;
        isActive = notice.isActive;
      };
      notices.add(nextId, newNotice);
      nextId += 1;
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Notice Management - Admin Only
  public shared ({ caller }) func createNotice(input : NoticeInput) : async NoticeId {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create notices");
    };
    let id = nextId;
    nextId += 1;

    let newNotice : Notice = {
      id;
      title = input.title;
      description = input.description;
      category = input.category;
      createdAt = Time.now();
      imageUrl = input.imageUrl;
      authorName = input.authorName;
      isActive = true;
    };

    notices.add(id, newNotice);
    id;
  };

  public shared ({ caller }) func updateNotice(id : NoticeId, input : NoticeInput) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update notices");
    };
    switch (notices.get(id)) {
      case (null) { Runtime.trap("Notice not found") };
      case (?existing) {
        let updatedNotice : Notice = {
          id = existing.id;
          title = input.title;
          description = input.description;
          category = input.category;
          createdAt = existing.createdAt;
          imageUrl = input.imageUrl;
          authorName = input.authorName;
          isActive = existing.isActive;
        };
        notices.add(id, updatedNotice);
      };
    };
  };

  public shared ({ caller }) func deleteNotice(id : NoticeId) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete notices");
    };
    if (notices.get(id) == null) { Runtime.trap("Notice not found") };
    notices.remove(id);
  };

  // Public Query Functions - No authorization required (accessible to all including guests)
  public query func getNotice(id : NoticeId) : async Notice {
    switch (notices.get(id)) {
      case (null) { Runtime.trap("Notice not found") };
      case (?notice) { notice };
    };
  };

  public query func getAllNotices() : async [Notice] {
    notices.values().toArray().sort(Notice.compareByCreatedAt);
  };

  public query func getNoticesByCategory(category : Category) : async [Notice] {
    let filtered = List.empty<Notice>();
    for (notice in notices.values()) {
      if (notice.category == category) {
        filtered.add(notice);
      };
    };
    filtered.toArray().sort(Notice.compareByCreatedAt);
  };

  public query func searchNotices(queryText : Text) : async [Notice] {
    let lowerQuery = queryText.toLower();
    let results = List.empty<Notice>();

    for (notice in notices.values()) {
      let titleMatch = notice.title.toLower().contains(#text lowerQuery);
      let descMatch = notice.description.toLower().contains(#text lowerQuery);
      if (titleMatch or descMatch) {
        results.add(notice);
      };
    };

    results.toArray().sort(Notice.compareByCreatedAt);
  };

  public query func getDashboardStats() : async DashboardStats {
    var activeCount = 0;
    let categoryCounts = List.empty<(Category, Nat)>();

    for (notice in notices.values()) {
      if (notice.isActive) { activeCount += 1 };

      // Count per category
      let existingIndex = categoryCounts.findIndex(
        func(tuple) { tuple.0 == notice.category }
      );

      switch (existingIndex) {
        case (?index) {
          let existing = categoryCounts.at(index);
          categoryCounts.put(index, (existing.0, existing.1 + 1));
        };
        case (null) {
          categoryCounts.add((notice.category, 1));
        };
      };
    };

    {
      totalNotices = notices.size();
      activeNotices = activeCount;
      noticesByCategory = categoryCounts.toArray();
    };
  };
};
