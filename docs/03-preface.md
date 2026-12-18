---
title: "Preface"
---

# Preface

Kubernetes là một công nghệ cực kỳ mạnh mẽ và đã đạt được mức độ phổ biến nhanh chóng. Nó đã tạo cơ sở cho những tiến bộ thực sự trong cách chúng ta quản lý việc triển khai phần mềm.  Phần mềm dựa trên API và hệ thống phân tán đã được thiết lập tốt, nếu không muốn nói là được áp dụng rộng rãi, khi Kubernetes xuất hiện.  Nó đã thể hiện một cách xuất sắc những nguyên tắc này, là nền tảng cho sự thành công của nó, nhưng nó cũng mang lại một điều gì đó quan trọng khác. Trong quá khứ gần đây, phần mềm tự động hội tụ về trạng thái mong muốn đã được tuyên bố chỉ có thể thực hiện được ở các công ty công nghệ khổng lồ với đội ngũ kỹ sư tài năng nhất.  Giờ đây, mọi tổ chức đều có thể triển khai phần mềm có tính sẵn sàng cao, tự phục hồi, tự động mở rộng quy mô nhờ dự án Kubernetes. Chúng ta có một tương lai phía trước, nơi các hệ thống phần mềm chấp nhận các chỉ thị cấp cao, rộng rãi từ chúng ta và thực hiện chúng để mang lại kết quả mong muốn bằng cách khám phá các điều kiện, điều hướng các trở ngại đang thay đổi và sửa chữa các vấn đề mà không cần sự can thiệp của chúng ta. Hơn nữa, các hệ thống này sẽ thực hiện việc đó nhanh hơn và đáng tin cậy hơn bao giờ hết khi chúng ta thực hiện các thao tác thủ công.  Kubernetes đã đưa tất cả chúng ta đến gần hơn với tương lai đó. Tuy nhiên, sức mạnh và khả năng đó phải trả giá bằng một số sự phức tạp bổ sung. Mong muốn chia sẻ kinh nghiệm của chúng tôi để giúp đỡ người khác vượt qua sự phức tạp đó là lý do tại sao chúng tôi quyết định viết cuốn sách này.

Bạn nên đọc cuốn sách này nếu muốn sử dụng Kubernetes để xây dựng nền tảng ứng dụng cấp sản xuất. Nếu bạn đang tìm một cuốn sách giúp bạn bắt đầu với Kubernetes hoặc một bài viết về cách Kubernetes hoạt động thì đây không phải là cuốn sách phù hợp. Có rất nhiều thông tin về những chủ đề này trong các cuốn sách khác, trong tài liệu chính thức, trong vô số bài đăng trên blog và chính mã nguồn. Chúng tôi khuyên bạn nên kết hợp việc đọc cuốn sách này với nghiên cứu và thử nghiệm của riêng bạn để tìm ra các giải pháp mà chúng tôi thảo luận, vì vậy, chúng tôi hiếm khi đi sâu vào các ví dụ về phong cách hướng dẫn  *từng bước*.  Chúng tôi cố gắng trình bày càng nhiều lý thuyết càng tốt và để lại hầu hết *cách thực hiện* dưới dạng bài tập cho người đọc.

Xuyên suốt cuốn sách này, bạn sẽ tìm thấy hướng dẫn dưới dạng các lựa chọn, công cụ, mẫu và cách thực hành. Điều quan trọng là phải đọc hướng dẫn này với sự hiểu biết về cách các tác giả nhìn nhận thực tiễn xây dựng nền tảng ứng dụng.  Chúng tôi là những kỹ sư và kiến trúc sư được triển khai tại nhiều công ty trong danh sách Fortune 500 để giúp họ hiện thực hóa khát vọng nền tảng của mình từ ý tưởng đến sản xuất. Chúng tôi đã sử dụng Kubernetes làm nền tảng để đạt được điều đó kể từ đầu năm 2015, khi Kubernetes đạt đến `1.0`.  Chúng tôi đã cố gắng tập trung nhiều nhất có thể vào các mẫu và triết lý hơn là vào các công cụ, vì công cụ mới xuất hiện nhanh hơn chúng tôi có thể viết! Tuy nhiên, chúng ta chắc chắn phải chứng minh những mô hình đó bằng công cụ phù hợp nhất hiện nay.

Chúng tôi đã đạt được những thành công lớn trong việc hướng dẫn các nhóm trong hành trình sử dụng nền tảng đám mây để chuyển đổi hoàn toàn cách họ xây dựng và phân phối phần mềm. Điều đó nói lên rằng, chúng tôi cũng đã nếm trải thất bại. Lý do phổ biến dẫn đến thất bại là quan niệm sai lầm của tổ chức về những gì Kubernetes sẽ giải quyết. Đây là lý do tại sao chúng tôi đi sâu vào khái niệm này từ rất sớm. Trong thời gian này, chúng tôi đã tìm thấy một số lĩnh vực đặc biệt thú vị đối với khách hàng của mình.  Những cuộc trò chuyện giúp khách hàng tiến xa hơn trên con đường sản xuất hoặc thậm chí giúp họ xác định điều đó đã trở thành thông lệ. Những cuộc trò chuyện này trở nên phổ biến đến mức chúng tôi quyết định có lẽ đã đến lúc viết một cuốn sách!

Mặc dù chúng tôi đã thực hiện hành trình sản xuất này với các tổ chức hết lần này đến lần khác nhưng chỉ có một sự nhất quán chính giữa các tổ chức.  Đó là con đường  *không bao* *giờ* giống nhau, cho dù đôi khi chúng ta có muốn nó đến thế nào đi chăng nữa. Với suy nghĩ này, chúng tôi muốn đặt kỳ vọng rằng nếu bạn đọc cuốn sách này để tìm kiếm “chương trình 5 bước” để đưa vào sản xuất hoặc “10 điều mà mọi người dùng Kubernetes nên biết”, thì bạn sẽ thất vọng. Chúng tôi ở đây để nói về nhiều điểm quyết định và những cái bẫy mà chúng tôi đã thấy, đồng thời củng cố nó bằng những ví dụ và giai thoại cụ thể khi thích hợp. Những thực tiễn tốt nhất vẫn tồn tại nhưng phải luôn được nhìn qua lăng kính của chủ nghĩa thực dụng.  Không có cách tiếp cận chung nào phù hợp cho tất cả mọi người và “Điều đó còn tùy” là câu trả lời hoàn toàn hợp lệ cho nhiều câu hỏi mà bạn chắc chắn sẽ phải đối mặt trên hành trình.

Như vậy, chúng tôi đặc biệt khuyến khích bạn *thử thách* cuốn sách này! Khi làm việc với khách hàng, chúng tôi luôn khuyến khích họ thử thách và nâng cao sự hướng dẫn của chúng tôi. Kiến thức rất linh hoạt và chúng tôi luôn cập nhật các phương pháp tiếp cận của mình dựa trên các tính năng, thông tin và ràng buộc mới. Bạn nên tiếp tục xu hướng đó; khi không gian gốc trên đám mây tiếp tục phát triển, bạn chắc chắn sẽ quyết định đi những con đường thay thế từ những gì chúng tôi đề xuất.  Chúng tôi ở đây để cho bạn biết về những điều chúng tôi đã gặp phải để bạn có thể cân nhắc quan điểm của chúng tôi với quan điểm của bạn.

**xvi** **|** **Preface**

## Conventions Used in This Book

Các quy ước đánh máy sau đây được sử dụng trong cuốn sách này:

*Italic* Cho biết các điều khoản, URL, địa chỉ email, tên tệp và phần mở rộng tệp mới.

```
Constant width
```

Được sử dụng trong danh sách chương trình, cũng như trong các đoạn văn để đề cập đến các thành phần chương trình như tên biến hoặc hàm, cơ sở dữ liệu, kiểu dữ liệu, biến môi trường, câu lệnh và từ khóa.

```
Constant width bold
```

Hiển thị các lệnh hoặc văn bản khác mà người dùng phải nhập theo nghĩa đen.

```
Constant width italic
```

Hiển thị văn bản cần được thay thế bằng giá trị do người dùng cung cấp hoặc bằng giá trị được xác định theo ngữ cảnh.

Các loại Kubernetes được viết hoa, như trong Pod, Service và StatefulSet.

Phần tử này biểu thị một mẹo hoặc gợi ý.

Yếu tố này biểu thị một ghi chú chung.

Yếu tố này biểu thị một cảnh báo hoặc thận trọng.

## Sử dụng ví dụ về mã

Tài liệu bổ sung (ví dụ về mã, bài tập, v.v.) có sẵn để tải xuống và thảo luận tại *https://github.com/production-kubernetes*.

Nếu bạn có câu hỏi kỹ thuật hoặc vấn đề khi sử dụng các ví dụ về mã, vui lòng gửi email đến *bookquestions@oreilly.com*.

**Preface** **|** **xvii**

Cuốn sách này ra đời để giúp bạn hoàn thành công việc của mình. Nói chung, nếu mã ví dụ được cung cấp cùng với cuốn sách này, bạn có thể sử dụng nó trong các chương trình và tài liệu của mình.  Bạn không cần liên hệ với chúng tôi để xin phép trừ khi bạn đang sao chép một phần đáng kể của mã. Ví dụ: viết một chương trình sử dụng nhiều đoạn mã từ cuốn sách này không cần phải có sự cho phép.  Việc bán hoặc phân phối các ví dụ từ sách của O'Reilly cần phải có sự cho phép. Trả lời câu hỏi bằng cách trích dẫn cuốn sách này và trích dẫn mã ví dụ không cần phải có sự cho phép. Việc kết hợp một lượng lớn mã ví dụ từ cuốn sách này vào tài liệu sản phẩm của bạn cần phải có sự cho phép.

Chúng tôi đánh giá cao nhưng nhìn chung không yêu cầu ghi công.  Ghi công thường bao gồm tiêu đề, tác giả, nhà xuất bản và ISBN. Ví dụ: "*Production Kubernetes* của Josh Rosso, Rich Lander, Alexander Brand và John Harris (O'Reilly). Bản quyền 2021 Josh Rosso, Rich Lander, Alexander Brand và John Harris, 978-1-492-09231-5."

Nếu bạn cảm thấy việc sử dụng mã ví dụ nằm ngoài phạm vi sử dụng hợp pháp hoặc sự cho phép nêu trên, vui lòng liên hệ với chúng tôi theo địa chỉ *permissions@oreilly.com*. **Học trực tuyến O'Reilly**

Trong hơn 40 năm, *O'Reilly Media* đã cung cấp đào tạo, kiến thức và hiểu biết sâu sắc về công nghệ và kinh doanh để giúp các công ty thành công.

Mạng lưới chuyên gia và nhà đổi mới độc đáo của chúng tôi chia sẻ kiến thức và chuyên môn của họ thông qua sách, bài báo và nền tảng học tập trực tuyến của chúng tôi.  Nền tảng học tập trực tuyến của O’Reilly cung cấp cho bạn quyền truy cập theo yêu cầu vào các khóa đào tạo trực tiếp, lộ trình học tập chuyên sâu, môi trường mã hóa tương tác cũng như bộ sưu tập văn bản và video khổng lồ từ O’Reilly và 200+ nhà xuất bản khác. Để biết thêm thông tin, hãy truy cập *http://oreilly.com*.

### Cách liên hệ với chúng tôi

Vui lòng giải quyết các nhận xét và câu hỏi liên quan đến cuốn sách này tới nhà xuất bản:

O'Reilly Media, Inc. 1005 Gravenstein Xa Lộ Phía Bắc Sebastopol, CA 95472 800-998-9938 (ở Hoa Kỳ hoặc Canada) 707-829-0515 (quốc tế hoặc địa phương) 707-829-0104 (fax)

**xviii** **|** **Preface**

Chúng tôi có một trang web dành cho cuốn sách này, nơi chúng tôi liệt kê các lỗi sai, ví dụ và bất kỳ thông tin bổ sung nào. Bạn có thể truy cập trang này tại *https://oreil.ly/production-kubernetes*.

Gửi email đến  *bookquestions@oreilly.com* để nhận xét hoặc đặt câu hỏi kỹ thuật về cuốn sách này.

Để biết tin tức và thông tin về sách và khóa học của chúng tôi, hãy truy cập *http://oreilly.com*.

Tìm chúng tôi trên Facebook: *http://facebook.com/oreilly*

Theo dõi chúng tôi trên Twitter: *http://twitter.com/oreillymedia*

Xem chúng tôi trên YouTube: *http://youtube.com/oreillymedia*

## Lời cảm ơn

Các tác giả xin cảm ơn Katie Gamanji, Michael Goodness, Jim Weber, Jed Salazar, Tony Scully, Monica Rodriguez, Kris Dockery, Ralph Bankston, Steve Sloka, Aaron Miller, Tunde Olu-Isa, Alex Withrow, Scott Lowe, Ryan Chapple và Kenan Dervisevic vì những đánh giá và phản hồi của họ về bản thảo. Cảm ơn Paul Lundin vì đã khuyến khích phát triển cuốn sách này và xây dựng đội ngũ Kỹ thuật Hiện trường đáng kinh ngạc tại Heptio. Mọi người trong nhóm đã đóng góp theo một cách nào đó bằng cách cộng tác và phát triển nhiều ý tưởng và kinh nghiệm mà chúng tôi trình bày trong 450 trang tiếp theo. Cũng xin cảm ơn Joe Beda, Scott Buchanan, Danielle Burrow và Tim Coventry-Cox tại VMware vì sự hỗ trợ của họ khi chúng tôi khởi xướng và phát triển dự án này. Cuối cùng, xin cảm ơn John Devins, Jeff Bleiel và Christopher Faucher tại O'Reilly vì sự hỗ trợ và phản hồi liên tục của họ.

Các tác giả cũng muốn gửi lời cảm ơn cá nhân đến những người sau đây:

Josh: Tôi muốn cảm ơn Jessica Appelbaum vì sự hỗ trợ vô lý của cô ấy, đặc biệt là bánh kếp việt quất, trong khi tôi dành thời gian cho cuốn sách này.  Tôi cũng muốn cảm ơn mẹ tôi, Angela và bố, Joe, vì đã là nền tảng cho tôi lớn lên.

Giàu: Tôi muốn cảm ơn vợ tôi, Taylor, và các con, Raina, Jasmine, Max và John, vì sự hỗ trợ và thông cảm của họ trong khi tôi dành thời gian viết cuốn sách này. Tôi cũng muốn cảm ơn mẹ tôi, Jenny và bố tôi, Norm, vì họ đã là những tấm gương tuyệt vời.

Alexander: Tình yêu và lời cảm ơn của tôi xin gửi tới người vợ tuyệt vời của tôi, Anais, người đã hết sức ủng hộ tôi khi tôi dành thời gian viết cuốn sách này. Tôi cũng xin cảm ơn gia đình, bạn bè và đồng nghiệp đã giúp đỡ tôi có được như ngày hôm nay. John: Tôi muốn cảm ơn người vợ xinh đẹp của tôi, Christina, vì tình yêu và sự kiên nhẫn của cô ấy trong suốt quá trình tôi thực hiện cuốn sách này. Tôi cũng xin cảm ơn gia đình và bạn bè thân thiết đã luôn ủng hộ và động viên tôi trong suốt thời gian qua.

**Preface** **|** **xix**

