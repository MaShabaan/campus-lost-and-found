
1. Problem Statement
Losing personal stuff on campus is a huge problem. Students and staff lose their phones, IDs, or keys all the time. Right now, there's no organized way to report these lost items or return things you find. Usually, people just post on random Facebook groups, which gets messy, and there's no way to actually prove who the real owner is when someone finds an item. This leads to a lot of lost items just never going back to their owners.

2. Target Users
We have three main users for this system:

Students & Staff: The main users who will post lost or found items, search for their stuff, and submit claims.

Staff / Moderators: The people who will manage the process. They review the claims, verify that the person actually owns the item, and handle the return.

3. Goals
Make a central place for everyone on campus to post and find lost items.

Save people time instead of scrolling through social media groups.

Create a safe process so items are only returned to their actual owners (using staff verification).

Let users leave reviews about their experience.

4. How to Solve the Problem
We are building a full-stack web app using React, Node.js, and MongoDB.
Here is how it works:
First, a user logs in and posts an item (either lost or found) and uploads a picture.
Other users can search and browse these items.
If someone finds a match, they can submit a claim.
Then, a campus staff member steps in, checks the claim, verifies the details, and marks the item as returned.
Finally, the user can leave a review about the process.

5. Usage Patterns
Posting: A student logs in, clicks to post a found item, uploads a photo, and adds a description.

Searching: A user goes to the home page and filters by category (like wallets, phones, etc.) to find their lost item.

Claiming: The user finds their item, clicks on it, and submits a claim with some proof.

Staff Verification: A staff member logs in, sees the pending claim, checks the proof, and approves the return.